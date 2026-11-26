"""Create the editable V6 model library and a less fragmented, flat-shaded mountain foundation."""
import bpy,bmesh,json,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));REPO=os.path.dirname(ROOT)
bpy.ops.wm.open_mainfile(filepath=os.path.join(REPO,'art_v4/source/Yanjing_Mountain_City_Editable.blend'))
palette=json.load(open(os.path.join(ROOT,'palette.json'),encoding='utf8'))
def linear(h):return tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in [int(h[i:i+2],16)/255 for i in (1,3,5)])
for mat in bpy.data.materials:
 key=next((k for k in sorted(palette,key=len,reverse=True) if 'MAT_'+k in mat.name),None)
 if key:
  mat.diffuse_color=(*linear(palette[key]),1)
  if mat.use_nodes:
   for n in mat.node_tree.nodes:
    if n.type=='BSDF_PRINCIPLED':n.inputs['Base Color'].default_value=mat.diffuse_color;n.inputs['Roughness'].default_value=1
col=bpy.data.collections['ENV_MOUNTAIN_FOUNDATION'];changed=0
for ob in col.objects:
 if ob.type=='MESH' and '_Face' in ob.name and len(ob.data.vertices)==5 and len(ob.data.polygons)==4:
  old=ob.data;verts=[tuple(v.co) for v in old.vertices[:4]];me=bpy.data.meshes.new(ob.name+'_FlatPlane');me.from_pydata(verts,[],[(0,1,2,3)]);me.update()
  for mat in old.materials:me.materials.append(mat)
  bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();ob.data=me;changed+=1
os.makedirs(os.path.join(ROOT,'models'),exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'source/Yanjing_V6_Styled_Library.blend'))
# Batch only the export copy by material, retain the editable source above.
buckets={}
for ob in list(col.objects):
 if ob.type=='MESH':buckets.setdefault(tuple(m.name for m in ob.data.materials),[]).append(ob)
for key,obs in buckets.items():
 if len(obs)>1:
  bpy.ops.object.select_all(action='DESELECT')
  for ob in obs:ob.select_set(True)
  bpy.context.view_layer.objects.active=obs[0];bpy.ops.object.join();obs[0].name='V6_FOUNDATION_'+'_'.join(key)
bpy.ops.object.select_all(action='DESELECT')
for ob in col.objects:ob.select_set(True)
bpy.context.view_layer.objects.active=bpy.data.objects['ENV_MOUNTAIN_FOUNDATION']
bpy.ops.export_scene.gltf(filepath=os.path.join(ROOT,'models/ENV_MOUNTAIN_FOUNDATION.glb'),export_format='GLB',use_selection=True,export_animations=False,export_extras=True)
bpy.ops.export_scene.fbx(filepath=os.path.join(ROOT,'models/ENV_MOUNTAIN_FOUNDATION.fbx'),use_selection=True,object_types={'MESH','EMPTY'},axis_forward='-Z',axis_up='Y',apply_unit_scale=True,bake_anim=False)
json.dump(dict(flattenedRockFaces=changed,floorTop=0,foundationTop=-.46,foundationBottom=-52,keptGameplayGeometry=True),open(os.path.join(ROOT,'docs/model_revision.json'),'w'),indent=2)
print('V6_MODELS_READY',changed,'flat rock planes')

