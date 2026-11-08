"""
Exports the LockIT! locker from the original Blender file to a raw GLB.

Run from the site folder with Blender 5.x headless, pointing at the source .blend:

    blender -b "<path>/locker-lockit-v5.blend" --python scripts/export-locker.py

Then optimize it. Do NOT join or flatten: every part stays a separate mesh so the web
scene can swing the doors and light up the electronics.

    npx gltf-transform dedup assets-src/lockit.raw.glb assets-src/a.glb
    npx gltf-transform weld assets-src/a.glb assets-src/b.glb
    npx gltf-transform quantize assets-src/b.glb assets-src/c.glb
    npx gltf-transform prune assets-src/c.glb public/models/lockit.glb

The medium door is saved OPEN (62 degrees about its hinge) in the .blend. This script
closes it first, so every door starts closed in the browser.
"""
import math
import os

import bpy
import mathutils

OUT = os.path.join(os.getcwd(), "assets-src", "lockit.raw.glb")

hinge = mathutils.Vector((-0.134, -0.047, 0.0))
T = mathutils.Matrix.Translation(hinge)
R = mathutils.Matrix.Rotation(math.radians(62), 4, "Z")
M = T @ R @ T.inverted()
for name in ("Door_Medium", "Medium_Servo", "Medium_Servo_Horn", "Medium_Latch_Magnet"):
    obj = bpy.data.objects[name]
    obj.matrix_world = M @ obj.matrix_world
bpy.context.view_layer.update()

bpy.ops.object.select_all(action="DESELECT")
count = 0
for obj in bpy.context.scene.objects:
    if obj.type == "MESH" and obj.name != "Floor":
        obj.select_set(True)
        count += 1
print("Exporting", count, "meshes to", OUT)

bpy.ops.export_scene.gltf(
    filepath=OUT,
    export_format="GLB",
    use_selection=True,
    export_apply=True,
    export_yup=True,
    export_cameras=False,
    export_lights=False,
    export_materials="EXPORT",
    export_animations=False,
)
