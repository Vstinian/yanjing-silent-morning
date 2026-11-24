import bpy,os,json,math
from mathutils import Vector
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.open_mainfile(filepath=os.path.join(ROOT,'source','Yanjing_Art_Day02_Library.blend'))
D=json.load(open(os.path.join(ROOT,'source','layout_day01.json'),encoding='utf8'))
manifest=json.load(open(os.path.join(ROOT,'asset_manifest.json'),encoding='utf8'))
for a in manifest['assets']:bpy.data.objects[a['id']].location=(0,0,0)
scene=bpy.data.scenes.new('YANJING_DAY02_ASSEMBLY');bpy.context.window.scene=scene
scene.render.engine='BLENDER_EEVEE';scene.render.resolution_x=1600;scene.render.resolution_y=1000;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='PNG';scene.view_settings.view_transform='Standard';scene.unit_settings.system='METRIC'
scene.world=bpy.data.worlds.new('Assembly_Sky');scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=bpy.data.worlds.get('ASSET_LIBRARY_World').node_tree.nodes['Background'].inputs[0].default_value
sun=bpy.data.lights.new('Assembly_Sun','SUN');sun.energy=2.2;lo=bpy.data.objects.new('Assembly_Sun',sun);scene.collection.objects.link(lo);lo.rotation_euler=(math.radians(28),math.radians(-26),math.radians(-28))
def xyz(v):return(v[0],v[2],v[1])
placements=[]
def place(id,asset,pos,scale=(1,1,1),rz=0):
 o=bpy.data.objects.new(id,None);o.instance_type='COLLECTION';o.instance_collection=bpy.data.collections[asset];scene.collection.objects.link(o);o.location=xyz(pos);o.scale=scale;o.rotation_euler[2]=rz;o['asset_id']=asset;o['logical_id']=id;placements.append({'id':id,'asset':asset,'position_unity':pos,'scale_blender':scale,'rotation_blender_z':rz});return o
def box(id,pos,size,mat):
 bpy.ops.mesh.primitive_cube_add(size=1,location=xyz(pos));o=bpy.context.object;o.name=id;o.dimensions=(size[0],size[2],size[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(bpy.data.materials['MAT_'+mat]);return o
for o in D['objects']:
 id=o['id'];p=o['pos'];s=o['size']
 if 'Floor'in id or 'Pier'in id or id=='STOP01_Track':box(id,p,s,'floor')
 elif o.get('bridge'):place(id,'PROP_INK_BRIDGE',[p[0],0,p[2]],(s[0]/2,s[2]/3,1))
 elif o.get('node'):
  bpy.ops.mesh.primitive_cylinder_add(vertices=20,radius=.24,depth=.08,location=xyz(p));bpy.context.object.name=id;bpy.context.object.data.materials.append(bpy.data.materials['MAT_accent'])
 elif 'Wall'in id and o['type']=='cube':
  along_z=s[2]>s[0];length=s[2]if along_z else s[0];thick=s[0]if along_z else s[2]
  # Repeat at 4m where possible, with a final trimmed span.
  n=max(1,math.ceil(length/4));seg=length/n
  for i in range(n):
   q=[p[0],p[1]-s[1]/2,p[2]];q[2 if along_z else 0]+=(-length/2+seg*(i+.5));place(id+'_'+str(i),'ENV_WALL_4M',q,(seg/4,thick/.25,s[1]/3),math.pi/2 if along_z else 0)
 elif 'Parapet'in id:box(id,p,s,'wall')
for id,z in[('SC01_EntryFrame',-1),('SC01_ExitFrame',12.4),('SC02_ExitGate',31.5)]:place(id,'ENV_GATE_5M',[0,0,z],(.96,.75,1))
# Shared door hinges are opened for this static art review assembly, not a gameplay state.
for id,angle in [('DoorHinge_L',-math.pi/2),('DoorHinge_R',math.pi/2)]:bpy.data.objects[id].rotation_euler[2]=angle
place('WIND01','PROP_WINDWHEEL',[-6,0,22]);place('BELL01','PROP_BELL_SMALL',[6,0,23]);place('STOP01','PROP_STOP_PLATFORM',[-1.1,0,28.3],(.55,.55,1))
place('CUB01','CHR_STONE_LION',[-5.2,0,28.3],(.55,.55,.55));place('LION03','CHR_STONE_LION',[0,0,36.5],(1.05,1.05,1.05))
place('TOWER03','ENV_BELLTOWER',[0,0,53]);place('WIND03','PROP_WINDWHEEL',[-8,0,46.4],(.8,.8,.8));place('STOP03','PROP_STOP_PLATFORM',[8,0,46.5])
for symbol,x,z in [('wind',-4.9,20.6),('ring',4.9,20.6),('stop',-1.1,29.2),('wind',-6.45,40.4),('ring',1.55,40.4),('stop',9.55,40.4)]:place('SIGN_'+symbol+'_'+str(z),'PROP_SIGN_'+symbol.upper(),[x,0,z])
# Sparse scene ink and wall hatching; additive decoration does not change paths.
for i in range(20):
 cu=bpy.data.curves.new('ShadowHatch_'+str(i),'CURVE');cu.dimensions='3D';cu.bevel_depth=.005;s=cu.splines.new('POLY');s.points.add(1);x=-9.6+i*.16;s.points[0].co=(x,31.21,.3,1);s.points[1].co=(x+.7,31.21,1.15,1);ob=bpy.data.objects.new(cu.name,cu);scene.collection.objects.link(ob);ob.data.materials.append(bpy.data.materials['MAT_ink'])
for c in D['cameras']:
 if c['id']=='CAM03_BELL':c['position']=[23,15,18]
 ca=bpy.data.cameras.new(c['id']);ob=bpy.data.objects.new(c['id'],ca);scene.collection.objects.link(ob);ob.location=xyz(c['position']);ob.rotation_euler=(Vector(xyz(c['target']))-ob.location).to_track_quat('-Z','Y').to_euler();ca.type='ORTHO';ca.ortho_scale=c['ortho'];ca.clip_end=300
 # Cut away the foreground gate for the final puzzle camera so it cannot hide the lion.
 for foreground in scene.objects:
  if foreground.name=='SC02_ExitGate' or foreground.name.startswith('SC02_BackWall') or foreground.name.startswith('SC03_SideWall_13'):
   foreground.hide_render=c['id']=='CAM03_BELL'
 scene.camera=ob;scene.render.filepath=os.path.join(ROOT,'renders',c['id']+'_DAY02.png');bpy.ops.render.render(write_still=True)
for foreground in scene.objects:
 if foreground.name=='SC02_ExitGate' or foreground.name.startswith('SC02_BackWall') or foreground.name.startswith('SC03_SideWall_13'):foreground.hide_render=False
scene.camera=bpy.data.objects['CAM02_COURT'];scene['review_note']='Static art assembly: doors open, bridges visible. Runtime state remains owned by program.'
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'source','Yanjing_Art_Day02_Assembly.blend'))
json.dump({'source_layout':'layout_day01.json','placements':placements,'static_review_only':True},open(os.path.join(ROOT,'scene_placements.json'),'w',encoding='utf8'),ensure_ascii=False,indent=2)
print('DAY02_SCENE_COMPLETE',len(placements))
