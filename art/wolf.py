"""Build ByteWolf's faceted, articulated logo with Blender 5.3.

Run blender -b --factory-startup --python-exit-code 1 -P art/wolf.py
The camera looks down -Y. Points are given in the 48 x 46 logo frame,
relative to the centre line, with the third coordinate toward the camera.
"""
from math import radians
from pathlib import Path

import bpy
from mathutils import Vector

folder = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
studio = bpy.data.collections.new("Studio")
scene.collection.children.link(studio)
logo = bpy.data.objects.new("ByteWolf", None)
scene.collection.objects.link(logo)

# Pigments in sRGB. Preserve separate slots for the responsive eyes and ear inlays.
palette = [
    ("Onyx", "10121b"), ("Graphite", "272c3b"), ("Gunmetal", "454e65"),
    ("Ridge", "75819d"), ("Porcelain", "f3f7ff"), ("Ice", "b3ccff"),
    ("Cobalt", "234bff"), ("Indigo", "0c218c"), ("Eyes", "f4fbff"),
    ("Nose", "070a12"), ("Ink", "191d28"),
]


def channel(value):
    c = int(value, 16)/255
    return c/12.92 if c <= .04045 else ((c+.055)/1.055)**2.4


materials = []
for label, rgb in palette:
    mat = bpy.data.materials.new(label)
    mat.diffuse_color = [channel(rgb[k:k+2]) for k in (0, 2, 4)] + [1]
    mat.metallic = .22 if label != "Eyes" else 0
    mat.roughness = .31
    surface = mat.node_tree.nodes.get("Principled BSDF")
    surface.inputs["Base Color"].default_value = mat.diffuse_color
    surface.inputs["Metallic"].default_value = mat.metallic
    surface.inputs["Roughness"].default_value = mat.roughness
    materials.append(mat)


def point(p):
    x, y, z = p
    return Vector((x, -z, 22-y))


def piece(name, triangles, pivot, side):
    vertices, indices, slots = [], [], []
    origin = point(pivot)
    for color, a, b, c in triangles:
        face = []
        for v in (a, b, c):
            pos = point((v[0]*side, v[1], v[2])) - origin
            if pos not in vertices:
                vertices.append(pos)
            face.append(vertices.index(pos))
        indices.append(face)
        slots.append(color)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], indices)
    for mat in materials:
        mesh.materials.append(mat)
    for f, slot in zip(mesh.polygons, slots):
        f.material_index = slot
    # The cheeks and ears are individually closed solids.
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(mesh)
    assert all(edge.is_manifold for edge in bm.edges), name
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    obj.location = origin
    obj.parent = logo


for side in (1, -1):
    # The vertical ridge projects forward into the muzzle. Cut the cheek
    # planes along the original wolf's white chevrons.
    top, brow, bridge = (0,8.4,4), (0,15,10), (0,24,12.4)
    snout, nose, chin = (0,32.5,18), (0,38.1,17), (0,44,7.8)
    base, temple, tuft, jaw = (8,9,3), (19,19,2), (23,25,0), (13,30,3)
    outer, inner = (16.2,18.8,6), (5.3,22.8,11.6)
    cheek, flick = (7.6,28.1,9), (12.7,25.1,7)
    lip, tip = (3.7,33,15.6), (4.6,36,12.3)
    back, rear, nape = (0,11,-6), (15,20,-7), (0,32,-4)
    faces = [
        (2,top,base,brow), (1,base,outer,brow), (2,base,temple,outer),
        (0,brow,outer,inner), (10,brow,inner,bridge),
        (1,bridge,inner,snout), (0,inner,lip,snout),
        (8,outer,flick,inner), (4,inner,flick,cheek), (5,inner,cheek,lip),
        (10,temple,tuft,outer), (1,outer,tuft,flick),
        (0,flick,tuft,jaw), (2,flick,jaw,cheek),
        (1,cheek,jaw,tip), (4,cheek,tip,lip),
        (9,snout,lip,nose), (0,lip,tip,nose), (2,nose,tip,chin),
        (10,tip,jaw,chin),
        # Rear facets and blue perimeter.
        (6,base,temple,rear), (7,temple,tuft,rear),
        (6,tuft,jaw,rear), (7,jaw,nape,chin), (6,jaw,rear,nape),
        (1,base,rear,back), (2,top,base,back), (0,rear,nape,back),
    ]
    # Mirror both halves into one closed object.
    if side == 1:
        half = faces
    else:
        mirrored = [(m, *((-x,y,z) for x,y,z in pts)) for m,*pts in half]
        piece("Mask", half + mirrored, (0,22,0), 1)

    peak = (23,0,-3.8)
    inset, notch, fold = (18.9,6.8,-.5), (11.6,10.5,2.9), (16.9,15.8,2)
    shell = (16,12,-6)
    ears = [
        (2,base,peak,notch), (3,peak,inset,notch),
        (1,peak,temple,inset), (0,inset,temple,fold),
        (0,fold,temple,base), (10,base,notch,fold),
        (6,notch,inset,fold),
        (7,peak,shell,temple), (6,base,shell,peak), (0,base,temple,shell),
    ]
    piece("EarR" if side > 0 else "EarL", ears, (side*13.5,14,2.5), side)

# Export the neutral pose only. The site animates the three pivots at runtime.
bpy.ops.export_scene.gltf(filepath=str(folder.parent/"public"/"wolf.glb"),
                         export_format="GLB", export_animations=False)

# Preview the greeting in Blender with the same three pivots.
scene.render.fps = 30
scene.frame_start = 1
scene.frame_end = 150
for frame, yaw, pitch, roll, ears in [
        (1, -43, 7, 7, 5), (23, 13, -4, -3, 0),
        (42, -6, 0, 0, 0), (71, -6, 0, 0, 0),
        (79, 16, 4, -12, 9), (89, 18, 0, -10, 0),
        (119, 9, 0, -6, 0), (142, -6, 0, 0, 0)]:
    logo.rotation_euler = (radians(pitch), radians(-roll), radians(yaw))
    logo.keyframe_insert("rotation_euler", frame=frame)
    for ear, sign in [("EarL",1),("EarR",-1)]:
        obj = bpy.data.objects[ear]
        obj.rotation_euler.y = radians(sign*ears)
        obj.keyframe_insert("rotation_euler", frame=frame)


def aim(obj, position):
    studio.objects.link(obj)
    obj.location = position
    obj.rotation_euler = (-obj.location).to_track_quat("-Z","Y").to_euler()


cam = bpy.data.cameras.new("Mark")
cam.type = "ORTHO"
cam.ortho_scale = 54
scene.camera = bpy.data.objects.new("Mark", cam)
aim(scene.camera, (0,-110,0))
world = bpy.data.worlds.new("Softbox")
world.color = (.52,.54,.64)
scene.world = world
for name, position, power in [("Key", (-45,-52,72), 95000),
                               ("Fill", (55,-30,5), 29000),
                               ("Edge", (-10,44,38), 72000)]:
    light = bpy.data.lights.new(name, "AREA")
    light.energy, light.size = power, 45
    aim(bpy.data.objects.new(name,light), position)
scene.render.engine = "CYCLES"
scene.render.film_transparent = True
scene.cycles.samples = 12
scene.render.resolution_x = scene.render.resolution_y = 256
scene.render.resolution_percentage = 100
scene.frame_set(42)
scene.view_settings.view_transform = "Standard"
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.filepath = str(folder.parent/"public"/"wolf.png")
bpy.context.preferences.filepaths.save_version = 0
bpy.context.preferences.filepaths.file_preview_type = "NONE"
bpy.ops.wm.save_as_mainfile(filepath=str(folder/"ByteWolf.blend"), compress=True)
bpy.ops.render.render(write_still=True)
