import bpy,os
from mathutils import Vector
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.open_mainfile(filepath=os.path.join(ROOT,'source','Yanjing_Art_Day02_Assembly.blend'))
scene=bpy.data.scenes['YANJING_DAY02_ASSEMBLY'];bpy.context.window.scene=scene
foreground=[o for o in scene.objects if o.name=='SC02_ExitGate' or o.name.startswith('SC02_BackWall') or o.name.startswith('SC03_SideWall_13')]
for ob in foreground:ob.hide_render=True
scene.camera=scene.objects['CAM03_BELL'];scene.camera.location=(23,18,15);scene.camera.rotation_euler=(Vector((0,44,1.6))-scene.camera.location).to_track_quat('-Z','Y').to_euler();scene.render.filepath=os.path.join(ROOT,'renders','CAM03_BELL_DAY02.png');bpy.ops.render.render(write_still=True)
for ob in foreground:ob.hide_render=False
scene.camera=scene.objects['CAM02_COURT'];bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'source','Yanjing_Art_Day02_Assembly.blend'))
print('FINAL_CAMERA_CUTAWAY',len(foreground))
