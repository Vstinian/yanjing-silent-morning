"""Editable complete art assembly; runtime logic remains in the game project."""
import bpy,json,os
from mathutils import Vector
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));REPO=os.path.dirname(ROOT)
bpy.ops.wm.open_mainfile(filepath=os.path.join(ROOT,'source/Yanjing_Mountain_City_Editable.blend'))
layout=json.load(open(os.path.join(ROOT,'scene_placements.json'),encoding='utf8'))
base=json.load(open(os.path.join(REPO,'source/layout.json'),encoding='utf8'))
scene=bpy.data.scenes.new('YANJING_V4_GAME_ASSEMBLY');bpy.context.window.scene=scene
scene.render.engine='BLENDER_EEVEE';scene.render.resolution_x=1856;scene.render.resolution_y=850;scene.render.resolution_percentage=100
scene.world=bpy.data.worlds['V3_QuietSky'];scene.view_settings.view_transform='Standard';scene.unit_settings.system='METRIC'
sun=bpy.data.lights.new('V4_Morning','SUN');sun.energy=2.5;light=bpy.data.objects.new('V4_Morning',sun);scene.collection.objects.link(light);light.rotation_euler=(.45,-.4,-.5)
def xyz(p):return(p[0],p[2],p[1])
for item in base['objects']:
    if not any(word in item['id']for word in('Floor','Pier','Parapet')):continue
    bpy.ops.mesh.primitive_cube_add(size=1,location=xyz(item['pos']));ob=bpy.context.object;ob.name=item['id'];ob.dimensions=xyz(item['size'])
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);ob.data.materials.append(bpy.data.materials['MAT_'+item['mat']])
instances=[]
for p in layout['placements']:
    ob=bpy.data.objects.new(p['id'],None);scene.collection.objects.link(ob);ob.instance_type='COLLECTION';ob.instance_collection=bpy.data.collections[p['asset']]
    ob.location=xyz(p['position_unity']);ob.scale=p['scale_blender'];ob.rotation_euler.z=p['rotation_blender_z'];ob['asset_id']=p['asset'];ob['visible_camera_mask']=p['visible_camera_mask'];instances.append(ob)
for index,c in enumerate(layout['cameras']):
    data=bpy.data.cameras.new(c['id']);camera=bpy.data.objects.new(c['id'],data);scene.collection.objects.link(camera);camera.location=xyz(c['position'])
    camera.rotation_euler=(Vector(xyz(c['target']))-camera.location).to_track_quat('-Z','Y').to_euler();data.type='ORTHO';data.ortho_scale=c['ortho']/1.6;data.clip_end=300
scene.camera=bpy.data.objects['CAM01_ENTRY']
for ob in instances:ob.hide_render=not bool(ob['visible_camera_mask']&1)
scene['review_note']='Static art assembly. Source components editable; all dynamic gate/bridge states are controlled by the Unity/browser game.'
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'source/Yanjing_V4_Game_Assembly.blend'))
print('V4_ASSEMBLY_READY',len(instances))
