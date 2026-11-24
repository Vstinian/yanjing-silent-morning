import bpy, json, math, os, sys, random
from mathutils import Vector
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D=json.load(open(os.path.join(ROOT,'source','layout.json'),encoding='utf8'))
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def xyz(p): return (p[0],p[2],p[1])
def rgb(h):
 c=[int(h[i:i+2],16)/255 for i in (1,3,5)]
 return tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in c)
def mat(name,color):
 m=bpy.data.materials.new(name);m.diffuse_color=(*rgb(color),1);m.use_nodes=True;n=m.node_tree.nodes;n.clear();out=n.new('ShaderNodeOutputMaterial');em=n.new('ShaderNodeEmission');em.inputs['Strength'].default_value=1
 if name=='MAT_ink':em.inputs['Color'].default_value=(*rgb(color),1)
 else:
  diffuse=n.new('ShaderNodeBsdfDiffuse');diffuse.inputs['Color'].default_value=(1,1,1,1);sr=n.new('ShaderNodeShaderToRGB');ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.interpolation='CONSTANT';ramp.color_ramp.elements.remove(ramp.color_ramp.elements[1]);base=rgb(color)
  for idx,(pos,factor)in enumerate([(0,.58),(.35,.82),(.70,1.0)]):
   el=ramp.color_ramp.elements[0]if idx==0 else ramp.color_ramp.elements.new(pos);el.position=pos;el.color=(*(v*factor for v in base),1)
  m.node_tree.links.new(diffuse.outputs[0],sr.inputs[0]);m.node_tree.links.new(sr.outputs[0],ramp.inputs[0]);m.node_tree.links.new(ramp.outputs[0],em.inputs['Color'])
 m.node_tree.links.new(em.outputs[0],out.inputs[0]);return m
M={k:mat('MAT_'+k,v) for k,v in D['colors'].items()}
M['white']=mat('MAT_Blockout','#D6D9DD');M['whitefloor']=mat('MAT_BlockoutFloor','#EEF0F2')
def curve(name,points,width=.012,material='ink',closed=False):
 cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.bevel_depth=width;cu.bevel_resolution=0;sp=cu.splines.new('POLY');sp.points.add(len(points)-1)
 for v,co in zip(sp.points,points):v.co=(*co,1)
 sp.use_cyclic_u=closed;ob=bpy.data.objects.new(name,cu);bpy.context.collection.objects.link(ob);ob.data.materials.append(M[material]);return ob
def mesh(name,verts,faces):
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update();ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob);return ob
for o in D['objects']:
 p=xyz(o['pos']);s=o['size'];t=o['type']
 if t=='cube':
  bpy.ops.mesh.primitive_cube_add(size=1,location=p);ob=bpy.context.object;ob.dimensions=(s[0],s[2],s[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 elif t=='sphere':
  bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=8,radius=.5,location=p);ob=bpy.context.object;ob.scale=(s[0],s[2],s[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 elif t=='cylinder':
  bpy.ops.mesh.primitive_cylinder_add(vertices=16,radius=s[0],depth=s[1],location=p);ob=bpy.context.object
 elif t=='roof':
  w,h,d=s;verts=[]
  for y in[-d/2,d/2]:
   for x,z in[(-w/2,.18*h),(-w*.38,0),(0,h),(w*.38,0),(w/2,.18*h)]:verts.append((x,y,z))
  faces=[(i,i+1,i+6,i+5)for i in range(4)]+[(0,1,2,3,4),(9,8,7,6,5)];ob=mesh(o['id'],verts,faces);ob.location=p
 else:continue
 ob.name=o['id'];ob.data.materials.append(M[o['mat']]);ob['source_id']=o['id'];ob['collider']=o.get('collider',True);ob['day01_placeholder']=True
 if 'rotation'in o:ob.rotation_euler[1]=-math.radians(o['rotation'][2])
 bpy.context.view_layer.update()
 # Exclude floor tessellation and sphere latitude grids; outline key angular edges only.
 if t in['cube','roof'] and not ('Floor'in o['id'] or 'BRIDGE'in o['id']):
  for e in ob.data.edges:
   a=ob.matrix_world@ob.data.vertices[e.vertices[0]].co;b=ob.matrix_world@ob.data.vertices[e.vertices[1]].co
   curve('INK_'+o['id'],[a,b],.009)
 if o.get('symbol'):
  # Deterministic vector symbol drawn on the front-facing panel (Unity -Z).
  sid=o['symbol'];px,py,pz=o['pos'];scale=min(s[0],s[1])*.36;pts=[]
  if sid=='wind':
   pts=[(math.cos(a)*(.15+.65*a/(math.pi*3)),math.sin(a)*(.15+.65*a/(math.pi*3)))for a in [i*math.pi*3/48 for i in range(49)]]
  elif sid=='stop':pts=[(-.8,-.8),(.8,-.8),(.8,.8),(-.8,.8),(-.8,-.8)]
  else:pts=[(-.7,.7),(0,0),(.7,.7),(0,0),(0,-.8)]
  curve('SYM_'+o['id'],[(px+a*scale,pz-s[2]/2-.025,py+b*scale)for a,b in pts],.025)
  if sid=='stop':curve('SYM_STOPBAR_'+o['id'],[(px-.5*scale,pz-s[2]/2-.025,py),(px+.5*scale,pz-s[2]/2-.025,py)],.025)
 # Sparse wall cracks, authored geometry rather than surface noise.
 if o['mat']=='wall'and t=='cube'and s[0]>4 and s[1]>2:
  x,y,z=o['pos'];curve('DETAIL_Crack_'+o['id'],[(x-s[0]*.19,z-s[2]/2-.015,y+s[1]*.49),(x-s[0]*.18,z-s[2]/2-.015,y+s[1]*.18),(x-s[0]*.24,z-s[2]/2-.015,y+s[1]*.05)],.008)
# Hatch strips in architectural shade. Fixed world-space strokes, not noisy screen-space lines.
for i in range(32):
 x=-9.7+i*.18
 curve('HATCH_SC02_'+str(i),[(x,31.19,.2),(x+.9,31.19,1.45)],.008)
# Character scale reference, editable simple meshes.
bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=.22,location=(0,0,1.48));bpy.context.object.name='CHR_Player_Head';bpy.context.object.data.materials.append(M['paper'])
bpy.ops.mesh.primitive_cone_add(vertices=12,radius1=.36,radius2=.19,depth=1.1,location=(0,0,.72));bpy.context.object.name='CHR_Player_Coat';bpy.context.object.data.materials.append(M['accent'])
for cam in D['cameras']:
 data=bpy.data.cameras.new(cam['id']);ob=bpy.data.objects.new(cam['id'],data);bpy.context.collection.objects.link(ob);ob.location=xyz(cam['position']);ob.rotation_euler=(Vector(xyz(cam['target']))-ob.location).to_track_quat('-Z','Y').to_euler();data.type='ORTHO';data.ortho_scale=cam['ortho'];data.clip_end=300
 ob['target_unity']=cam['target'];ob['unity_orthographic_size']=cam['ortho']/3.2
bpy.ops.object.light_add(type='SUN',location=(10,-10,20));sun=bpy.context.object;sun.name='LIGHT_Main';sun.data.energy=2.0;sun.rotation_euler=(math.radians(28),math.radians(-24),math.radians(-25))
sc=bpy.context.scene;sc.render.engine='BLENDER_EEVEE';sc.render.resolution_x=1600;sc.render.resolution_y=1000;sc.render.resolution_percentage=100;sc.render.image_settings.file_format='PNG';sc.world.color=rgb(D['colors']['sky']);sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(*rgb(D['colors']['sky']),1)
sc.view_settings.view_transform='Standard';sc.view_settings.look='Medium High Contrast'if 'Medium High Contrast' in [] else 'None'
sc.camera=bpy.data.objects['CAM01_ENTRY'];sc['units']='1 unit = 1 metre';sc.unit_settings.system='METRIC';sc['delivery']='Day01 blockout + lookdev. Bridges visible in model exports for spatial inspection; Unity hides them initially.'
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':area.spaces.active.region_3d.view_perspective='CAMERA';area.spaces.active.shading.type='MATERIAL'
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'source','Yanjing_Day01.blend'))
# Render 4 whitebox views then 3 look-development views with identical camera transforms.
original={ob.name:list(ob.data.materials)for ob in sc.objects if ob.type=='MESH'}
for ob in sc.objects:
 if ob.type=='MESH':ob.data.materials.clear();ob.data.materials.append(M['whitefloor']if'Floor'in ob.name else M['white'])
for cam in D['cameras']:
 sc.camera=bpy.data.objects[cam['id']];sc.render.filepath=os.path.join(ROOT,'renders',cam['id']+'_whitebox.png');bpy.ops.render.render(write_still=True)
for ob in sc.objects:
 if ob.type=='MESH':
  ob.data.materials.clear()
  for m in original[ob.name]:ob.data.materials.append(m)
for cam in D['cameras'][:3]:
 sc.camera=bpy.data.objects[cam['id']];sc.render.filepath=os.path.join(ROOT,'renders',cam['id']+'_lookdev.png');bpy.ops.render.render(write_still=True)
sc.camera=bpy.data.objects['CAM01_ENTRY']
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'source','Yanjing_Day01.blend'))
# Export with portable PBR colors; keep source .blend's actual toon nodes intact.
for material in bpy.data.materials:
 color=tuple(material.diffuse_color);material.use_nodes=True;n=material.node_tree.nodes;n.clear();bs=n.new('ShaderNodeBsdfPrincipled');bs.inputs['Base Color'].default_value=color;bs.inputs['Roughness'].default_value=1;out=n.new('ShaderNodeOutputMaterial');material.node_tree.links.new(bs.outputs[0],out.inputs[0])
bpy.ops.export_scene.gltf(filepath=os.path.join(ROOT,'models','Yanjing_Day01.glb'),export_format='GLB',export_cameras=True,export_extras=True)
try:bpy.ops.export_scene.fbx(filepath=os.path.join(ROOT,'models','Yanjing_Day01.fbx'),use_selection=False,object_types={'MESH','CAMERA'},apply_unit_scale=True,axis_forward='-Z',axis_up='Y')
except Exception as e:print('FBX_EXPORT_WARNING',e)
# Original texture assets, generated natively at 256 px, real transparent alpha.
for name,cross in [('hatch_diagonal',False),('hatch_cross',True)]:
 img=bpy.data.images.new(name,width=256,height=256,alpha=True);pix=[]
 for y in range(256):
  for x in range(256):
   line=(x+y)%24<2 or(cross and(x-y)%24<2);pix.extend([.16,.21,.26, .8 if line else 0])
 img.pixels=pix;img.filepath_raw=os.path.join(ROOT,'textures',name+'.png');img.file_format='PNG';img.save()
print('DAY01_BLENDER_COMPLETE',ROOT)
