"""Run with Blender 5.3 in background, passing the smiling reference JPEG after --.

The portrait is modelled in the orthographic camera's coordinate system. The
front uses the reference as a projected material. Each part gets its own
transparent render map to retain occlusion as the head turns in WebGL.
"""
import math
import sys
from pathlib import Path

import bpy
from math import exp, sqrt, sin, cos, pi

root = Path(__file__).resolve().parent
assets = root.parent / "public" / "portrait"
assets.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
photo = bpy.data.images.load(str(Path(sys.argv[sys.argv.index("--")+1]).resolve()))
assert tuple(photo.size) == (1105, 1060), "Use the smiling 3/5 portrait"
photo.pack()

# Cross-sections: height in the reference, left/right contour, front,
# depth at temples or seams, and horizontal apex.
hair = [
    (31, 435, 531, 64, 35, 479), (45, 355, 572, 107, 30, 478),
    (71, 328, 662, 141, 26, 472), (102,279,697,176,19,459),
    (122,244,705,196,18,457),(159,240,726,211,14,458),
    (199,216,756,202,12,451),(237,204,753,195,6,452),
    (272,201,755,182,7,452),(296,204,753,170,4,456),
    (320,221,766,155,2,456),(331,254,770,143,0,470),
    (374,251,750,124,-11,480),(402,270,749,98,-19,485),
    (418,288,756,87,-29,504),(436,311,760,79,-32,505),(457,337,773,55,-48,534),
    (488,439,789,37,-64,617),(519,560,789,23,-79,672),
    (533,622,765,12,-80,677),(573,671,747,-2,-85,700),
    (600,691,724,-17,-85,706),
]
head = [
    (146,353,579,179,85,444),(190,308,635,189,64,442),
    (252,297,675,196,59,441),(311,302,702,199,45,444),
    (339,308,728,199,36,448),(381,312,733,201,24,446),
    (404,312,726,204,22,446),(424,312,716,207,19,447),
    (444,314,705,208,16,449),(452,315,667,210,46,450),
    (494,318,671,212,48,453),(521,324,670,213,49,455),
    (553,339,664,211,56,458),(582,358,647,211,67,465),
    (608,374,625,207,84,470),(643,393,582,194,100,478),
    (664,418,551,183,115,479),(677,440,526,169,127,481),
    (680,457,508,152,138,482),(681,475,495,143,140,483)
]
collar = [
    (516,413,658,68,-3,528),(547,401,685,85,2,522),
    (583,390,705,89,2,523),(593,384,739,91,5,522),
    (615,370,779,98,9,530),(652,365,793,108,12,532),
    (730,379,788,133,22,548),(792,409,765,135,47,556),
    (855,432,713,138,63,559),(923,477,664,150,88,565),
    (985,493,635,158,117,566)
]
coat = [
    (555,653,706,-15,-45,682),(563,622,761,4,-54,695),
    (579,551,797,17,-58,694),(591,461,819,22,-61,702),
    (604,353,850,32,-66,695),(630,322,885,46,-70,658),
    (644,310,892,59,-72,637),(662,287,916,65,-76,623),
    (696,273,948,81,-78,611),(728,229,1001,86,-80,585),
    (767,188,1060,98,-89,582),(797,138,1100,107,-98,577),
    (824,102,1127,116,-101,577),(861,85,1148,121,-109,577),
    (922,65,1170,125,-117,583),(980,46,1183,133,-123,584)
]


def smoothstep(x):
    x = min(1, max(0, x))
    return x*x*(3-2*x)


def bump(x, y, cx, cy, w, h):
    return exp(-((x-cx)/w)**2 - ((y-cy)/h)**2)


def relief(name, x, y):
    if name == "Head":
        # Bridge, alae, tip, orbital sockets, zygomatic arches, lips and chin.
        depth = (36*bump(x,y,429,411,31,76) + 44*bump(x,y,421,450,33,24)
                 + 22*bump(x,y,467,445,23,17) + 13*bump(x,y,395,455,16,17)
                 - 9*bump(x,y,432,477,44,10) + 15*bump(x,y,462,521,79,45)
                 + 7*bump(x,y,463,538,60,12) - 7*bump(x,y,463,558,58,12)
                 + 18*bump(x,y,468,608,71,49) - 17*bump(x,y,622,576,73,67))
        for a,b in ((359,377),(518,354)):
            depth += (-14*bump(x,y,a,b,53,32) + 6*bump(x,y,a,b,21,16)
                      + 9*bump(x,y,a,b-36,62,16) + 15*bump(x,y,a+16,b+55,63,40))
        return depth - 28*bump(x,y,694,389,35,72)
    if name == "Hair":
        return (35*bump(x,y,385,134,86,75) + 51*bump(x,y,550,210,125,94)
                + 18*bump(x,y,684,263,80,73) - 32*bump(x,y,323,267,60,93))
    if name == "Coat":
        return (48*bump(x,y,354,727,86,114) + 43*bump(x,y,823,704,83,129)
                - 24*bump(x,y,225,777,30,98) - 22*bump(x,y,960,739,24,101))
    return 15*bump(x,y,528,749,211,40)


def material(name):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    nodes.clear()

    def node(kind, x, y):
        n = nodes.new("ShaderNode"+kind)
        n.location = x, y
        return n

    def calculate(op, a, b, x, y, clamp=False):
        n = node("Math", x, y)
        n.operation = op
        n.use_clamp = clamp
        for i, value in enumerate((a,b)):
            if isinstance(value, (float,int)):
                n.inputs[i].default_value = value
            else:
                links.new(value, n.inputs[i])
        return n.outputs[0]

    tex = node("TexImage", -860, 280)
    tex.image = photo
    tex.interpolation = "Cubic"
    # Luminance key is limited to the outer hair and dark jacket. Keep
    # highlights on the skin, eyes and white ribbed turtleneck opaque.
    rgb = tex.outputs[0]
    bg = calculate("SUBTRACT", .56, rgb, -620, -70)
    matte = calculate("MULTIPLY", bg, 2.6, -430, -70, True)
    weights = node("Attribute", -610, -310)
    weights.attribute_name = "Solid"
    alpha = calculate("MAXIMUM", matte, weights.outputs["Fac"], -200, -74)
    light = calculate("MULTIPLY", rgb, 1.13, -622, 230)
    tone = calculate("SUBTRACT", light, .005, -402, 230, True)
    emit = node("Emission", -183, 236)
    edge = calculate("MULTIPLY", alpha, alpha, -10, 45)
    links.new(calculate("MULTIPLY", tone, edge, 10, 292), emit.inputs[0])
    mix = node("MixShader", 214, 174)
    links.new(alpha, mix.inputs[0])
    links.new(node("BsdfTransparent", 0, -155).outputs[0], mix.inputs[1])
    links.new(emit.outputs[0], mix.inputs[2])
    links.new(mix.outputs[0], node("OutputMaterial", 431, 175).inputs[0])
    return mat


def model(name, profile, columns, step):
    vertices, coords, faces, solid = [], [], [], []
    heights = []
    for p, q in zip(profile,profile[1:]):
        n = math.ceil((q[0]-p[0])/step)
        for i in range(n):
            heights.append([v + (w-v)*i/n for v,w in zip(p,q)])
    heights.append(profile[-1])
    for row, (y,left,right,peak,base,cx) in enumerate(heights):
        for i in range(columns+1):
            x = left + (right-left)*i/columns
            dx = (x-cx) / ((right-cx) if x>cx else (cx-left))
            z = base + (peak-base)*sqrt(max(0,1-dx*dx)) + relief(name,x,y)
            u,v = x,y
            opaque = 1
            if name == "Hair":
                opaque = (smoothstep((x-291)/15)*smoothstep((725-x)/33)
                          *smoothstep((y-150)/30)*smoothstep((491-y)/40))
                # Continue the locks behind the cheeks at the temples.
                if x < 364 and y > 321:
                    u = min(x, 306 - (x-306)*.33)
                    v -= max(0, y-404)*smoothstep((x-288)/20)
                    opaque = 0
            if name == "Head":
                # Round the far ear toward the cranium.
                z -= 36*smoothstep((x-647)/37) * smoothstep((y-305)/45)
                opaque = smoothstep(min(x-left,right-x)/3) if 440 < y < 605 else 1
            if name == "Collar":
                # Reveal more fabric beneath the jaw when the head turns.
                bound = 680 - .0038*(x-482)**2
                v = max(y, bound + 4 + .16*max(0,bound+4-y))
                if x > 685:
                    # Project from just inside the sweater seam.
                    v = max(v, 612 + .48*(x-685))
                    u = min(x, 777)
            if name == "Coat":
                opaque = (smoothstep((x-339)/38) * smoothstep((820-x)/39)
                          * smoothstep((y-590)/17)
                          * smoothstep((min(x-left, right-x)-32)/24))
                # Continue the cropped far shoulder across the return.
                if x > 1048:
                    u = 1048 - (x-1048)*.54
                    v = y - max(0, y-763)*smoothstep((x-1048)/170)*.25
                if x > 970 and v > 951:
                    v = 951 - (v-951)
                if x > 1065 and y < 775+(x-1065)*.76:
                    v = 768 - (u-1048)*.38 - (775+(x-1065)*.76-y)
            vertices.append((x-600, -z, 480-y))
            coords.append((u/photo.size[0], 1-v/photo.size[1]))
            solid.append(opaque)
            if row and i:
                k = len(vertices)-1
                faces.append((k-columns-2,k-1,k,k-columns-1))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    uv = mesh.uv_layers.new()
    for loop in mesh.loops:
        uv.data[loop.index].uv = coords[loop.vertex_index]
    # Use a UV seam so interpolated texture samples behind the ear never
    # pass across the skin. Map that strip to hair above the temple.
    if name == "Hair":
        for face in mesh.polygons:
            x, _, z = face.center
            if 40 < x < 139 and 331 < 480-z < 457:
                for index in face.loop_indices:
                    px, _, pz = mesh.vertices[mesh.loops[index].vertex_index].co
                    uv.data[index].uv = ((660+.51*px)/1105, 1-(275-.36*pz)/1060)
    attr = mesh.attributes.new("Solid", "FLOAT", "POINT")
    attr.data.foreach_set("value", solid)
    mesh.materials.append(material(name))
    mesh.polygons.foreach_set("use_smooth", [True]*len(faces))
    obj = bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(obj)
    return obj


parts = [model("Coat", coat, 72, 9), model("Collar", collar, 42, 8),
         model("Hair", hair, 70, 8), model("Head", head, 84, 5)]

camera = bpy.data.cameras.new("Front")
camera.type = "ORTHO"
camera.ortho_scale = 1200
camera.clip_end = 4000
scene.camera = bpy.data.objects.new("Front",camera)
scene.collection.objects.link(scene.camera)
scene.camera.location = (0,-2400,0)
scene.camera.rotation_euler = (pi/2,0,0)
scene.render.engine = "CYCLES"
scene.cycles.samples = 6
scene.cycles.filter_width = .78
scene.cycles.use_denoising = False
scene.render.film_transparent = True
scene.render.resolution_x = 1200
scene.render.resolution_y = 960
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = "Standard"
scene.render.image_settings.file_format = "WEBP"
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.quality = 95
scene.render.filepath = str(assets/"prince.webp")
bpy.context.preferences.filepaths.save_version = 0
bpy.context.preferences.filepaths.file_preview_type = 'NONE'
bpy.ops.wm.save_as_mainfile(filepath=str(root/"Prince.blend"), compress=True)
bpy.ops.render.render(write_still=True)
for obj in parts:
    for other in parts:
        other.hide_render = other != obj
    scene.render.filepath = str(assets/(obj.name+".webp"))
    bpy.ops.render.render(write_still=True)

# Bake orthographic UVs. Omit the source photo and unused material data.
for obj in parts:
    obj.hide_render = False
    mesh = obj.data
    mesh.materials.clear()
    mesh.attributes.remove(mesh.attributes["Solid"])
    for loop in mesh.loops:
        x, _, z = mesh.vertices[loop.vertex_index].co
        mesh.uv_layers[0].data[loop.index].uv = (.5+x/1200, .5+z/960)
bpy.ops.export_scene.gltf(filepath=str(assets/"prince.glb"), export_format="GLB",
                          export_materials="NONE", export_animations=False)
