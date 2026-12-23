"""Blender orthographic portrait studies. Supply four JPEGs in gallery order."""
import bpy
from pathlib import Path
import sys

assets = Path(__file__).resolve().parent.parent / "public" / "portrait"
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 4
scene.cycles.use_denoising = False
scene.view_settings.view_transform = "Standard"
scene.render.resolution_x = 820
scene.render.resolution_y = 880
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "WEBP"
scene.render.image_settings.quality = 91

camera = bpy.data.cameras.new("Studies")
camera.type = "ORTHO"
camera.clip_end = 2400
camera.ortho_scale = 880
scene.camera = bpy.data.objects.new("Frame", camera)
scene.collection.objects.link(scene.camera)
scene.camera.location.z = 1800

bpy.ops.mesh.primitive_plane_add()
surface = bpy.context.object
material = bpy.data.materials.new("Contact print")
material.use_nodes = True
tree = material.node_tree
image = tree.nodes.new("ShaderNodeTexImage")
light = tree.nodes.new("ShaderNodeEmission")
tree.links.new(image.outputs[0], light.inputs[0])
tree.links.new(light.outputs[0], tree.nodes["Material Output"].inputs[0])
surface.data.materials.append(material)

for i,(path,(x,y)) in enumerate(zip(sys.argv[sys.argv.index("--")+1:], [(455,478),(490,489),(514,446),(512,457)])):
    image.image = bpy.data.images.load(str(Path(path).resolve()))
    w,h = image.image.size
    surface.scale = (w/2, h/2, 1)
    surface.location = (w/2-x, y-h/2, 0)
    scene.render.filepath = str(assets/f"study-{i+1}.webp")
    bpy.ops.render.render(write_still=True)
