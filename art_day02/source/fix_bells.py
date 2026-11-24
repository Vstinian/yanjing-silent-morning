import bpy,os,json,math,bmesh
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M=json.load(open(os.path.join(ROOT,'asset_manifest.json'),encoding='utf8'))
def fix_bell(name,scale):
 o=bpy.data.objects.get(name)
 if not o:return
 profile=[(0,.15),(-.10,.23),(-.27,.33),(-.43,.42),(-.9,.52),(-1.10,.60),(-1.16,.66)];N=24;verts=[]
 for inner in[False,True]:
  for z,r in profile:
   for j in range(N):a=j*math.tau/N;radius=max(.04,r-.04)if inner else r;verts.append((math.cos(a)*radius*scale,math.sin(a)*radius*scale,z*scale))
 offset=len(profile)*N;faces=[]
 for i in range(len(profile)-1):
  for j in range(N):
   a=i*N+j;b=i*N+(j+1)%N;faces.extend([(a,a+N,b+N,b),(offset+a,offset+b,offset+b+N,offset+a+N)])
 for j in range(N):
  a=j;b=(j+1)%N;faces.append((a,b,offset+b,offset+a));a=offset-N+j;b=offset-N+(j+1)%N;faces.append((a,offset+a,offset+b,b))
 mesh=bpy.data.meshes.new(name+'_ClosedWall');mesh.from_pydata(verts,[],faces);mesh.update();mesh.materials.append(bpy.data.materials['MAT_gold']);o.data=mesh
 bm=bmesh.new();bm.from_mesh(mesh);assert all(e.is_manifold for e in bm.edges),name;assert bm.calc_volume(signed=True)>0,name+' winding';bm.free()
for file in['Yanjing_Art_Day02_Library.blend','Yanjing_Art_Day02_Assembly.blend']:
 bpy.ops.wm.open_mainfile(filepath=os.path.join(ROOT,'source',file));fix_bell('Bell',1);fix_bell('TowerBell',1.75)
 if 'Library'in file:
  for aid in['PROP_BELL_SMALL','ENV_BELLTOWER']:
   bpy.context.window.scene=bpy.data.scenes['PLATE_'+aid];bpy.context.scene.render.filepath=os.path.join(ROOT,'renders',aid+'.png');bpy.ops.render.render(write_still=True)
  bpy.context.window.scene=bpy.data.scenes['ASSET_LIBRARY']
 else:bpy.context.window.scene=bpy.data.scenes['YANJING_DAY02_ASSEMBLY']
 bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'source',file))
# Export all assets consistently from the library; original toon materials stay in the saved source.
bpy.ops.wm.open_mainfile(filepath=os.path.join(ROOT,'source','Yanjing_Art_Day02_Library.blend'))
for material in bpy.data.materials:
 color=tuple(material.diffuse_color);material.use_nodes=True;n=material.node_tree.nodes;n.clear();bs=n.new('ShaderNodeBsdfPrincipled');bs.inputs['Base Color'].default_value=color;bs.inputs['Roughness'].default_value=1;out=n.new('ShaderNodeOutputMaterial');material.node_tree.links.new(bs.outputs[0],out.inputs[0])
for a in M['assets']:
 root=bpy.data.objects[a['id']];pos=root.location.copy();root.location=(0,0,0);bpy.ops.object.select_all(action='DESELECT')
 for ob in bpy.data.collections[a['id']].objects:ob.select_set(True)
 bpy.context.view_layer.objects.active=root;bpy.context.view_layer.update()
 bpy.ops.export_scene.gltf(filepath=os.path.join(ROOT,a['file_glb']),export_format='GLB',use_selection=True,export_extras=True,export_animations=False)
 bpy.ops.export_scene.fbx(filepath=os.path.join(ROOT,a['file_fbx']),use_selection=True,object_types={'MESH','EMPTY','OTHER'},axis_forward='-Z',axis_up='Y',apply_unit_scale=True,bake_anim=False)
 root.location=pos
print('BELLS_FIXED: closed manifold walls, outward winding, GLB and FBX regenerated')
