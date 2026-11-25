"""Editable Blender level assembly from the exact runtime placement file."""
import bpy,json,os,math
from mathutils import Vector
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); REPO=os.path.dirname(ROOT)
bpy.ops.wm.open_mainfile(filepath=os.path.join(ROOT,'source/Yanjing_Art_V3_Library.blend'))
layout=json.load(open(os.path.join(ROOT,'scene_placements.json'),encoding='utf8'))
base=json.load(open(os.path.join(REPO,'art_day02/source/layout_day01.json'),encoding='utf8'))
scene=bpy.data.scenes.new('YANJING_V3_GAME_ASSEMBLY'); bpy.context.window.scene=scene
scene.render.engine='BLENDER_EEVEE'; scene.render.resolution_x=1600; scene.render.resolution_y=1000; scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'; scene.view_settings.view_transform='Standard'; scene.unit_settings.system='METRIC'
scene.world=bpy.data.worlds['V3_QuietSky']; sun=bpy.data.lights.new('AssemblyMorning','SUN'); sun.energy=2.5
lo=bpy.data.objects.new('AssemblyMorning',sun); scene.collection.objects.link(lo); lo.rotation_euler=(.45,-.4,-.5)
def xyz(p): return(p[0],p[2],p[1])
for a in json.load(open(os.path.join(ROOT,'asset_manifest.json'),encoding='utf8'))['assets']:
    bpy.data.objects[a['id']].location=(0,0,0)
for item in base['objects']:
    if not ('Floor' in item['id'] or 'Pier' in item['id'] or item['id']=='STOP01_Track'): continue
    bpy.ops.mesh.primitive_cube_add(size=1,location=xyz(item['pos'])); ob=bpy.context.object; ob.name=item['id']
    ob.dimensions=xyz(item['size']); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); ob.data.materials.append(bpy.data.materials['MAT_floor'])
instances=[]
for p in layout['placements']:
    ob=bpy.data.objects.new(p['id'],None); scene.collection.objects.link(ob); ob.instance_type='COLLECTION'; ob.instance_collection=bpy.data.collections[p['asset']]
    ob.location=xyz(p['position_unity']); ob.scale=p['scale_blender']; ob.rotation_euler[2]=p['rotation_blender_z']; ob['asset_id']=p['asset']; ob['visible_camera_mask']=p['visible_camera_mask']; instances.append(ob)
for idx,c in enumerate(layout['cameras']):
    ca=bpy.data.cameras.new(c['id']); ob=bpy.data.objects.new(c['id'],ca); scene.collection.objects.link(ob)
    ob.location=xyz(c['position']); ob.rotation_euler=(Vector(xyz(c['target']))-ob.location).to_track_quat('-Z','Y').to_euler(); ca.type='ORTHO'; ca.ortho_scale=c['ortho']/1.6; ca.clip_end=300
    for instance in instances: instance.hide_render=not bool(instance['visible_camera_mask']&(1<<idx))
    scene.camera=ob; scene.render.filepath=os.path.join(ROOT,'renders',c['id']+'_BLENDER.png'); bpy.ops.render.render(write_still=True)
for ob in instances: ob.hide_render=False
scene.camera=bpy.data.objects['CAM00_OVERVIEW']; scene['review_note']='Static modeling review assembly. Actual door, bridge and mechanism states belong to the Unity/browser runtime.'
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'source/Yanjing_Art_V3_Assembly.blend'))
print('V3_ASSEMBLY_READY',len(instances))
