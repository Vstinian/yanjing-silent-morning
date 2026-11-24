"""Day 02 original game art. Blender 5 CLI, metres, library Z-up / exports Y-up.
Meshes are generated deterministically; no downloaded models or textures.
"""
import bpy, math, json, os, random
from mathutils import Vector, Matrix
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for d in ['models','renders','source','docs']:os.makedirs(os.path.join(ROOT,d),exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
PAL={'wall':'#DF8B79','wood':'#A95D58','floor':'#ECC3AD','stone':'#DCD3BE','roof':'#658891','ink':'#293747','paper':'#FFF4DB','accent':'#D95756','gold':'#D8B368','wind':'#88B5AC','stop':'#8495B8','sky':'#83CFD1'}
def linear(h):
 c=[int(h[i:i+2],16)/255 for i in(1,3,5)]
 return tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in c)
M={}
for name,h in PAL.items():
 m=bpy.data.materials.new('MAT_'+name);m.diffuse_color=(*linear(h),1);m.use_nodes=True;n=m.node_tree.nodes;n.clear();out=n.new('ShaderNodeOutputMaterial');em=n.new('ShaderNodeEmission');em.inputs[0].default_value=(*linear(h),1)
 if name!='ink':
  diffuse=n.new('ShaderNodeBsdfDiffuse');sr=n.new('ShaderNodeShaderToRGB');ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.interpolation='CONSTANT';ramp.color_ramp.elements.remove(ramp.color_ramp.elements[1])
  for i,(p,f)in enumerate([(0,.57),(.35,.82),(.72,1)]):
   el=ramp.color_ramp.elements[0]if i==0 else ramp.color_ramp.elements.new(p);el.position=p;el.color=(*(v*f for v in linear(h)),1)
  m.node_tree.links.new(diffuse.outputs[0],sr.inputs[0]);m.node_tree.links.new(sr.outputs[0],ramp.inputs[0]);m.node_tree.links.new(ramp.outputs[0],em.inputs[0])
 m.node_tree.links.new(em.outputs[0],out.inputs[0]);M[name]=m
LIB={};current=None;parent=None
def asset(name,pivot='bottom-centre',front='+Z (export)',notes=''):
 global current,parent
 col=bpy.data.collections.new(name);bpy.context.scene.collection.children.link(col)
 root=bpy.data.objects.new(name,None);col.objects.link(root);root['asset_id']=name;root['pivot']=pivot;root['forward_unity']=front;root['original_asset']=True
 current={'id':name,'root':root,'objects':[],'collection':col,'pivot':pivot,'notes':notes,'parts':[]};LIB[name]=current;parent=root;return root
def finish(ob,name,mat='stone',bevel=0):
 ob.name=name
 for c in list(ob.users_collection):c.objects.unlink(ob)
 current['collection'].objects.link(ob);ob.parent=parent;ob.data.materials.append(M[mat]);current['objects'].append(ob)
 if bevel and ob.type=='MESH':
  mod=ob.modifiers.new('small manufactured edge','BEVEL');mod.width=bevel;mod.segments=1
  bpy.context.view_layer.objects.active=ob;bpy.ops.object.modifier_apply(modifier=mod.name)
 return ob
def cube(name,p,s,mat='stone',bevel=.025):
 bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.dimensions=s;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return finish(o,name,mat,bevel)
def sphere(name,p,s,mat='stone',segments=12,rings=8):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=segments,ring_count=rings,radius=.5,location=p);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return finish(o,name,mat)
def cyl(name,p,r,h,mat='stone',verts=16):
 bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=h,location=p);return finish(bpy.context.object,name,mat)
def torus(name,p,major,minor,mat='stone',rotation=(0,0,0),seg=12,minorseg=5):
 bpy.ops.mesh.primitive_torus_add(major_segments=seg,minor_segments=minorseg,location=p,major_radius=major,minor_radius=minor,rotation=rotation);return finish(bpy.context.object,name,mat)
def line(name,pts,mat='ink',width=.008):
 c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=width;c.bevel_resolution=0;s=c.splines.new('POLY');s.points.add(len(pts)-1)
 for v,p in zip(s.points,pts):v.co=(*p,1)
 o=bpy.data.objects.new(name,c);current['collection'].objects.link(o);o.parent=parent;o.data.materials.append(M[mat]);current['objects'].append(o);return o
def part(name,p,axis,usage):
 global parent
 o=bpy.data.objects.new(name,None);current['collection'].objects.link(o);o.parent=current['root'];o.location=p;parent=o;current['parts'].append({'node':name,'axis_unity':axis,'usage':usage,'pivot_blender':p});return o
def resetparent():
 global parent
 parent=current['root']
def mesh(name,verts,faces,mat='roof'):
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);return finish(o,name,mat)
def roof(name,p=(0,0,0),w=5,d=2.4,h=.85):
 profile=[(-w/2,.22*h),(-w*.36,.10*h),(0,h),(w*.36,.10*h),(w/2,.22*h)]
 vs=[]
 for dz in[-d/2,d/2]:
  for lower in[False,True]:
   for x,z in profile:vs.append((x+p[0],dz+p[1],z+p[2]+.1-(.12 if lower else 0)))
 fs=[]
 for i in range(4):
  fs.extend([(i,i+10,i+11,i+1),(i+5,i+6,i+16,i+15),(i,i+1,i+6,i+5),(i+10,i+15,i+16,i+11)])
 fs.extend([(0,5,15,10),(4,14,19,9)]);mesh(name,vs,fs)
 # Readable ridge and sparse eave divisions.
 cube(name+'_Ridge',(p[0],p[1],p[2]+h+.15),(.13,d+.2,.13),'stone',.01)
 for yy in[-d/2,d/2]:
  line(name+'_FrontInk_'+str(yy),[(x+p[0],yy+p[1],z+p[2]+.106)for x,z in profile],width=.012)
 for yy in[-d*.28,0,d*.28]:line(name+'_TileSeam_'+str(yy),[(x+p[0],yy+p[1],z+p[2]+.11)for x,z in profile],mat='ink',width=.004)
def bellbody(name,p=(0,0,0),s=1):
 profile=[(0,.15),(-.10,.23),(-.27,.33),(-.43,.42),(-.9,.52),(-1.10,.60),(-1.16,.66)]
 vs=[];N=24
 for z,r in profile:
  for j in range(N):a=j*math.tau/N;vs.append((p[0]+math.cos(a)*r*s,p[1]+math.sin(a)*r*s,p[2]+z*s))
 fs=[]
 for i in range(len(profile)-1):
  for j in range(N):a=i*N+j;b=i*N+(j+1)%N;fs.append((a,b,b+N,a+N))
 # A physical bell wall: outward outer faces, inward inner faces, connected rims.
 outer_count=len(vs)
 for z,r in profile:
  for j in range(N):a=j*math.tau/N;vs.append((p[0]+math.cos(a)*max(.04,r-.04)*s,p[1]+math.sin(a)*max(.04,r-.04)*s,p[2]+z*s))
 fs=[tuple(reversed(f))for f in fs]
 for i in range(len(profile)-1):
  for j in range(N):a=i*N+j;b=i*N+(j+1)%N;fs.append((outer_count+a,outer_count+b,outer_count+b+N,outer_count+a+N))
 for j in range(N):
  a=j;b=(j+1)%N;fs.append((a,b,outer_count+b,outer_count+a));a=(len(profile)-1)*N+j;b=(len(profile)-1)*N+(j+1)%N;fs.append((a,outer_count+a,outer_count+b,b))
 mesh(name,vs,fs,'gold')
 torus(name+'_Lip',(p[0],p[1],p[2]-1.15*s),.63*s,.035*s,'gold',seg=24)
 for yy in[-1,1]:line(name+'_Engrave_'+str(yy),[(p[0]+.17*s,p[1]+yy*.33*s,p[2]-.30*s),(p[0]+.27*s,p[1]+yy*.53*s,p[2]-.92*s)],'wood',.006*s)
def symbol(name,p,kind,scale=.6):
 x,y,z=p
 if kind=='wind':pts=[(x+math.cos(a)*(.08+.28*a/(math.pi*3))*scale,y,z+math.sin(a)*(.08+.28*a/(math.pi*3))*scale)for a in[i*math.pi*3/48 for i in range(49)]]
 elif kind=='ring':pts=[(x-.28*scale,y,z+.28*scale),(x,y,z),(x+.28*scale,y,z+.28*scale),(x,y,z),(x,y,z-.32*scale)]
 else:pts=[(x-.28*scale,y,z-.28*scale),(x+.28*scale,y,z-.28*scale),(x+.28*scale,y,z+.28*scale),(x-.28*scale,y,z+.28*scale),(x-.28*scale,y,z-.28*scale)]
 line(name,pts,width=.020*scale)
 if kind=='stop':line(name+'_Bar',[(x-.18*scale,y,z),(x+.18*scale,y,z)],width=.020*scale)

# Environment modules.
asset('ENV_FLOOR_4M',pivot='top-surface centre',notes='4m grid; top surface Z=0')
cube('FloorSlab',(0,0,-.2),(4,4,.4),'floor',.03)
for x in[-1,0,1]:line('PavingJoint_X'+str(x),[(x,-1.99,.003),(x,1.99,.003)],'wood',.004)
line('PavingJoint_Y',[(-1.99,0,.004),(1.99,0,.004)],'wood',.004)
asset('ENV_WALL_4M',notes='Repeatable 4m wall; cracks kept sparse')
cube('Wall',(0,0,1.5),(4,.25,3),'wall',.018);cube('StoneFoot',(0,0,.14),(4,.36,.28),'stone');cube('WallCap',(0,0,3.02),(4.08,.44,.16),'roof')
line('CrackA',[(-1.17,-.132,2.9),(-1.10,-.134,2.44),(-1.23,-.134,2.31),(-1.15,-.134,2.1)],width=.006)
asset('ENV_COLUMN_3M')
cyl('Foot',(0,0,.12),.36,.24);cyl('Column',(0,0,1.62),.23,2.76,'wood');cube('Capital',(0,0,2.96),(.65,.65,.15),'wall')
asset('ENV_STEP_4M',notes='Top rises 0.2m; collision is a simple box')
cube('Step',(0,0,.10),(4,.6,.2),'stone',.02);line('StepEdge',[(-1.95,-.28,.205),(1.95,-.28,.205)],width=.006)
asset('ENV_ROOF_5M',pivot='attachment plane centre',notes='Closed solid roof; sparse seams; 5m x 2.4m')
roof('Roof')
asset('ENV_GATE_5M',notes='5m clear opening; two independently hinged doors')
for x in[-2.95,2.95]:cube('Jamb_'+str(x),(x,0,1.65),(.9,.65,3.3),'wall');cube('JambFoot_'+str(x),(x,0,.18),(1,.78,.36),'stone')
cube('Lintel',(0,0,3.35),(6.8,.7,.4),'wood');roof('GateRoof',(0,0,3.55),7.3,2.4,.85)
for side in[-1,1]:
 part('DoorHinge_'+('L'if side<0 else'R'),(side*2.48,-.05,0),'+Y','Swing 0 to ±90 degrees; model local side hinges')
 cube('DoorLeaf_'+str(side),(-side*1.23,0,1.45),(2.45,.14,2.9),'wood',.01)
 for j in range(1,5):line('DoorPlank_'+str(side)+'_'+str(j),[(-side*j*.49,-.078,.12),(-side*j*.49,-.078,2.8)],'wall',.006)
 torus('DoorRing_'+str(side),(-side*2.03,-.14,1.35),.12,.025,'gold',(math.pi/2,0,0))
resetparent()

# Mechanism props: all animation nodes have explicit local pivots.
asset('PROP_WINDWHEEL',notes='Rotor pivot at 2.8m; rotate around exported Z axis')
cyl('WindBase',(0,0,.14),.90,.28);cube('WindMast',(0,0,1.53),(.16,.18,2.75),'wood');part('Rotor_Pivot',(0,-.16,2.8),'+Z','Continuous rotation, 45–70 degrees/sec')
sphere('RotorHub',(0,0,0),(.35,.25,.35),'accent')
for i in range(4):
 a=i*math.pi/2;cx,cz=math.sin(a)*.62,math.cos(a)*.62;o=cube('Sail_'+str(i),(cx,0,cz),(.38,.08,1.15),'paper',.01);o.rotation_euler[1]=a
resetparent();cube('FlagPole',(1.2,0,1.9),(.08,.08,3.8),'wood');part('Flag_Pivot',(1.2,0,3.2),'+Y','Optional small sway, no cloth simulation');cube('Flag',(.56,0,0),(1.12,.04,.60),'paper',.005);resetparent()
asset('PROP_BELL_SMALL',notes='BellBody_Pivot at suspension, includes rim and clapper')
for x in[-.95,.95]:cube('BellPost_'+str(x),(x,0,1.45),(.18,.22,2.9),'wood')
cube('BellBeam',(0,0,2.9),(2.35,.25,.22),'wall');part('BellBody_Pivot',(0,0,2.73),'+X','Damped ±8 degree swing')
bellbody('Bell');cyl('ClapperRod',(0,0,-.85),.035,.7,'wood');sphere('Clapper',(0,0,-1.17),(.18,.18,.22),'wood');resetparent()
asset('PROP_STOP_PLATFORM',notes='The stop symbol faces the approach; no moving parts')
cube('StopBase',(0,0,.12),(2.4,2.4,.24),'stone');cube('StopTop',(0,0,.29),(2.15,2.15,.10),'stop',.015)
line('StopSymbol',[(-.43,-.43,.346),(.43,-.43,.346),(.43,.43,.346),(-.43,.43,.346),(-.43,-.43,.346)],width=.021)
line('StopSymbol_Bar',[(-.26,0,.346),(.26,0,.346)],width=.021)
for kind in['wind','ring','stop']:
 asset('PROP_SIGN_'+kind.upper(),notes='Original symbol; front is export -Z')
 cube('SignPost',(0,0,.95),(.12,.12,1.9),'wood');cube('SignBoard',(0,-.02,1.9),(1.25,.14,1.0),'paper',.02);symbol('Symbol_'+kind,(0,-.101,1.9),kind,1.25)
asset('PROP_INK_BRIDGE',pivot='top-surface centre',notes='2m wide x 3m long; visual only, use a box collider')
cube('InkBridge',(0,0,-.10),(2,3,.2),'paper',.02)
for x in[-.93,.93]:line('InkEdge_'+str(x),[(x,-1.46,.006),(x,1.46,.006)],width=.014)

# Stylised Chinese guardian lion, original low-poly silhouette, no skeleton required.
asset('CHR_STONE_LION',front='+Z (export)',notes='Scale variant for cub; animate root translation with 1cm body bob')
cube('LionPlinth',(0,0,.06),(1.0,1.3,.12),'stone')
sphere('LionBody',(0,-.12,.57),(.73,.90,.83),'stone')
sphere('LionChest',(0,.21,.67),(.73,.55,.84),'stone')
for side in[-1,1]:
 cube('FrontPaw_'+str(side),(side*.27,.37,.19),(.33,.43,.26),'stone',.065)
 sphere('BackHaunch_'+str(side),(side*.27,-.39,.36),(.39,.48,.51),'stone')
 for dx in[-.07,.06]:line('Toe_'+str(side)+str(dx),[(side*.27+dx,.58,.20),(side*.27+dx,.47,.22)],width=.007)
sphere('Head',(0,.35,1.11),(.76,.65,.75),'stone',16,10)
for i in range(11):
 a=i*math.tau/11;torus('ManeCurl_'+str(i),(math.cos(a)*.38,.24,1.12+math.sin(a)*.34),.09,.034,'stone',(math.pi/2,0,0),seg=8,minorseg=5)
for side in[-1,1]:
 sphere('Ear_'+str(side),(side*.34,.26,1.40),(.22,.18,.23),'stone')
 sphere('EyeSocket_'+str(side),(side*.18,.628,1.24),(.18,.075,.14),'ink')
 sphere('Eye_'+str(side),(side*.18,.668,1.25),(.073,.04,.073),'paper',10,6)
 brow=cube('Brow_'+str(side),(side*.19,.65,1.34),(.25,.07,.065),'stone',.02);brow.rotation_euler[1]=side*.16
sphere('Muzzle',(0,.67,1.04),(.44,.25,.28),'stone');sphere('Nose',(0,.79,1.13),(.19,.13,.12),'ink')
line('Mouth',[(-.18,.779,1.02),(0,.79,.975),(.18,.779,1.02)],width=.009)
torus('TailCurl',(0,-.60,.68),.17,.065,'stone',(math.pi/2,0,0),seg=12)

asset('ENV_BELLTOWER',notes='Complete silhouette assembly; collision supplied by level')
cube('TowerPlinth',(0,0,.18),(8,7,.36),'stone')
for x in[-3.05,3.05]:
 for y in[-2.5,2.5]:cyl('TowerColumn_'+str(x)+'_'+str(y),(x,y,2.56),.25,4.4,'wood');cyl('TowerFoot_'+str(x)+'_'+str(y),(x,y,.49),.43,.28)
for y in[-2.5,2.5]:cube('TowerBeam_'+str(y),(0,y,4.65),(7.2,.4,.42),'wall')
for x in[-3.05,3.05]:cube('TowerSideBeam_'+str(x),(x,0,4.65),(.4,5.4,.42),'wall')
roof('TowerRoof',(0,0,4.9),9,8.5,1.55)
part('TowerBell_Pivot',(0,0,4.30),'+X','Single gentle strike response')
bellbody('TowerBell',s=1.75);resetparent()
for i in range(3):cube('TowerStep_'+str(i),(0,-4.2+i*.25,.06*(i+1)),(3.2,.6,.12*(i+1)),'stone',.01)

# Mesh edge ink on manufactured parts only; avoid noisy sphere latitude lines.
for item in LIB.values():
 current=item
 for ob in list(item['objects']):
  if ob.type!='MESH' or any(k in ob.name for k in['Curl','Body','Chest','Head','Muzzle','Eye','Nose','Haunch','Ear','Tail']):continue
  parent=ob.parent;bpy.context.view_layer.update()
  # Sharp edges only. Bevelled meshes use vertex normals to filter near-flat internal diagonals.
  adj={tuple(sorted(e.vertices)):[] for e in ob.data.edges}
  for face in ob.data.polygons:
   for k in face.edge_keys:adj.get(tuple(sorted(k)),[]).append(face.normal.copy())
  for e in ob.data.edges:
   ns=adj[tuple(sorted(e.vertices))]
   if len(ns)==2 and ns[0].dot(ns[1])>.72:continue
   a=ob.matrix_local@ob.data.vertices[e.vertices[0]].co;b=ob.matrix_local@ob.data.vertices[e.vertices[1]].co
   line('INK_'+ob.name,[a,b],width=.0045)
 # Rounded forms get an inverted, back-face-culled hull so silhouettes retain ink.
 for ob in list(item['objects']):
  if ob.type!='MESH' or not any(k in ob.name for k in['Curl','Body','Chest','Head','Muzzle','Haunch','Ear','Tail']):continue
  if 'Bell'in ob.name or 'Pivot'in ob.name:continue
  parent=ob.parent;me=bpy.data.meshes.new('Silhouette_'+ob.name)
  verts=[v.co+v.normal*.007 for v in ob.data.vertices];faces=[tuple(reversed(p.vertices))for p in ob.data.polygons];me.from_pydata(verts,[],faces);me.update()
  outline=bpy.data.objects.new('OUTLINE_'+ob.name,me);item['collection'].objects.link(outline);outline.parent=ob.parent;outline.matrix_local=ob.matrix_local.copy();outline.data.materials.append(M['ink']);M['ink'].use_backface_culling=True;item['objects'].append(outline)
 resetparent()

def setup_scene(scene):
 scene.render.engine='BLENDER_EEVEE';scene.render.resolution_x=1400;scene.render.resolution_y=1050;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='PNG';scene.view_settings.view_transform='Standard';scene.world=bpy.data.worlds.new(scene.name+'_World');scene.world.use_nodes=True;scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(*linear(PAL['sky']),1)
 scene.unit_settings.system='METRIC'
 light=bpy.data.lights.new(scene.name+'_Sun','SUN');light.energy=2.2;lo=bpy.data.objects.new(scene.name+'_Sun',light);scene.collection.objects.link(lo);lo.rotation_euler=(math.radians(28),math.radians(-26),math.radians(-28))
def camera(scene,name,p,target,scale):
 ca=bpy.data.cameras.new(name);ob=bpy.data.objects.new(name,ca);scene.collection.objects.link(ob);ob.location=p;ob.rotation_euler=(Vector(target)-ob.location).to_track_quat('-Z','Y').to_euler();ca.type='ORTHO';ca.ortho_scale=scale;scene.camera=ob;return ob

scene=bpy.context.scene;scene.name='ASSET_LIBRARY';setup_scene(scene)
# Separate objects into an inspectable library grid. Export roots remain origin via temporary relocation.
manifest=[]
for i,item in enumerate(LIB.values()):
 root=item['root'];root.location=((i%4)*11,(i//4)*11,0);bpy.context.view_layer.update()
 corners=[ob.matrix_world@Vector(c)for ob in item['objects']if ob.type=='MESH'for c in ob.bound_box]
 lo=[min(v[j]for v in corners)-root.location[j]for j in range(3)];hi=[max(v[j]for v in corners)-root.location[j]for j in range(3)]
 tris=sum(sum(len(p.vertices)-2 for p in ob.data.polygons)for ob in item['objects']if ob.type=='MESH')
 manifest.append({'id':item['id'],'file_glb':'models/'+item['id']+'.glb','file_fbx':'models/'+item['id']+'.fbx','pivot':item['pivot'],'bounds_blender':{'min':lo,'max':hi},'dimensions_unity':[hi[0]-lo[0],hi[2]-lo[2],hi[1]-lo[1]],'triangle_count_mesh_only':tris,'animated_parts':item['parts'],'notes':item['notes']})
camera(scene,'CAM_LIBRARY',(45,-29,41),(16,17,0),55)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'source','Yanjing_Art_Day02_Library.blend'))
# Turntable plates in individual scenes; empty origin is at asset pivot.
for item in LIB.values():
 rscene=bpy.data.scenes.new('PLATE_'+item['id']);setup_scene(rscene);rscene.collection.children.link(item['collection']);original=item['root'].location.copy();item['root'].location=(0,0,0)
 rec=next(x for x in manifest if x['id']==item['id']);dim=rec['dimensions_unity'];height=dim[1];scale=max(dim[0],dim[2],height*1.4)*1.7
 camera(rscene,'CAM_'+item['id'],(scale*.7,scale*(.9 if item['id']=='CHR_STONE_LION'else-.9),scale*.6),(0,0,height*.46),scale)
 rscene.render.filepath=os.path.join(ROOT,'renders',item['id']+'.png');bpy.context.window.scene=rscene;bpy.ops.render.render(write_still=True);item['root'].location=original;rscene.camera.location+=original;rscene['camera_grid_corrected']=True
# Save library with all original toon materials and grouped parts.
bpy.context.window.scene=scene;bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'source','Yanjing_Art_Day02_Library.blend'))
# Portable PBR exports (do not overwrite editable toon source).
for material in bpy.data.materials:
 color=tuple(material.diffuse_color);material.use_nodes=True;n=material.node_tree.nodes;n.clear();bs=n.new('ShaderNodeBsdfPrincipled');bs.inputs['Base Color'].default_value=color;bs.inputs['Roughness'].default_value=1;out=n.new('ShaderNodeOutputMaterial');material.node_tree.links.new(bs.outputs[0],out.inputs[0])
for item in LIB.values():
 bpy.ops.object.select_all(action='DESELECT');original=item['root'].location.copy();item['root'].location=(0,0,0)
 for ob in[item['root']]+item['objects']+[x for x in item['collection'].objects if x.type=='EMPTY']:ob.select_set(True)
 bpy.context.view_layer.objects.active=item['root'];bpy.context.view_layer.update()
 bpy.ops.export_scene.gltf(filepath=os.path.join(ROOT,'models',item['id']+'.glb'),export_format='GLB',use_selection=True,export_extras=True,export_animations=False)
 bpy.ops.export_scene.fbx(filepath=os.path.join(ROOT,'models',item['id']+'.fbx'),use_selection=True,object_types={'MESH','EMPTY','OTHER'},axis_forward='-Z',axis_up='Y',apply_unit_scale=True,bake_anim=False)
 item['root'].location=original
json.dump({'version':'art-day02-v1','date':'2026-11-24','units':'metres','export_coordinate':'Y up; source Blender Z up','palette':PAL,'assets':manifest,'source':'source/Yanjing_Art_Day02_Library.blend'},open(os.path.join(ROOT,'asset_manifest.json'),'w',encoding='utf8'),ensure_ascii=False,indent=2)
print('DAY02_ASSETS_BUILT',len(manifest))
