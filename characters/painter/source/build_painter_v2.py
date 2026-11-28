"""Reference-matched seven-head painter, with hierarchical knee/elbow/ankle joints.
Blender +Y is front, +Z is up. Broad fabric shapes, not block primitives.
"""
import bpy,bmesh,math,json,base64
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[3];OUT=ROOT/'characters/painter'
bpy.ops.wm.read_factory_settings(use_empty=True)
COLORS={'robe':'#B9604D','ivory':'#F3E3C3','trousers':'#67677F','boots':'#45465A',
        'face':'#A77964','strap':'#55556B','bag':'#A08A71','bamboo':'#C49B66','ink':'#363545','bristles':'#514550'}
def linear(h):
 return [v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in [int(h[i:i+2],16)/255 for i in (1,3,5)]]
mats={}
for k,h in COLORS.items():
 m=bpy.data.materials.new('PAINTER_'+k);m.diffuse_color=(*linear(h),1);m.use_backface_culling=True;m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=m.diffuse_color;p.inputs['Roughness'].default_value=1;mats[k]=m
root=bpy.data.objects.new('CHR_PAINTER',None);bpy.context.collection.objects.link(root)
# name -> parent, neutral absolute xyz. Head crown/chin = 0.27m on a 1.90m body.
spec={
 'Painter_Pelvis':(None,(0,0,.94)),
 'Painter_Body':('Painter_Pelvis',(0,0,1.20)),
 'Painter_Head':('Painter_Body',(0,0,1.61)),
 'Painter_Arm_L':('Painter_Body',(-.225,0,1.49)),
 'Painter_Arm_R':('Painter_Body',(.225,0,1.49)),
 'Painter_Elbow_L':('Painter_Arm_L',(-.267,.005,1.25)),
 'Painter_Elbow_R':('Painter_Arm_R',(.267,.005,1.25)),
 'Painter_Wrist_R':('Painter_Elbow_R',(.305,.025,1.035)),
 'Painter_Leg_L':('Painter_Pelvis',(-.12,0,.94)),
 'Painter_Leg_R':('Painter_Pelvis',(.12,0,.94)),
 'Painter_Knee_L':('Painter_Leg_L',(-.12,0,.535)),
 'Painter_Knee_R':('Painter_Leg_R',(.12,0,.535)),
 'Painter_Foot_L':('Painter_Knee_L',(-.12,0,.13)),
 'Painter_Foot_R':('Painter_Knee_R',(.12,0,.13)),
 'Painter_Scarf':('Painter_Head',(0,-.08,1.72)),
 'Painter_Bag':('Painter_Body',(.27,.09,.96))}
pivots={}
for name,(parent,pos) in spec.items():
 ob=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(ob);ob.parent=pivots[parent] if parent else root
 ob.location=Vector(pos)-Vector(spec[parent][1] if parent else (0,0,0));pivots[name]=ob
def mesh(name,verts,faces,mat,parent='Painter_Body',smooth=True,outline=False,open_surface=False):
 origin=Vector(spec[parent][1]);me=bpy.data.meshes.new(name);me.from_pydata([Vector(v)-origin for v in verts],[],faces);me.update()
 bm=bmesh.new();bm.from_mesh(me)
 if not open_surface:bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
 bm.to_mesh(me);bm.free()
 for p in me.polygons:p.use_smooth=smooth
 ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob);ob.parent=pivots[parent];me.materials.append(mats[mat])
 if outline:
  hull=me.copy()
  for v in hull.vertices:v.co+=v.normal*.003
  bm=bmesh.new();bm.from_mesh(hull);bmesh.ops.reverse_faces(bm,faces=bm.faces);bm.to_mesh(hull);bm.free()
  hull.materials.clear();hull.materials.append(mats['ink']);ink=bpy.data.objects.new(name+'_Ink',hull);bpy.context.collection.objects.link(ink);ink.parent=ob.parent
 return ob
def loft(name,levels,mat,parent='Painter_Body',n=16,outline=True):
 verts=[]
 for z,rx,ry,cx,cy in levels:
  for i in range(n):
   a=math.tau*i/n;verts.append((cx+rx*math.cos(a),cy+ry*math.sin(a),z))
 faces=[tuple(reversed(range(n)))]+[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for k in range(len(levels)-1) for i in range(n)]+[tuple(range((len(levels)-1)*n,len(levels)*n))]
 return mesh(name,verts,faces,mat,parent,True,outline)
def panel(name,points,mat,parent='Painter_Body',thickness=.008):
 # Thin draped surface with enough depth variation to follow chest/shoulder curvature.
 n=len(points);verts=points+[(x,y-thickness,z) for x,y,z in points]
 return mesh(name,verts,[tuple(range(n)),tuple(reversed(range(n,n*2)))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],mat,parent,False,False)
def rod(name,a,b,r1,r2,mat,parent,n=10):
 a,b=Vector(a),Vector(b);d=(b-a).normalized();u=d.cross(Vector((0,0,1)))
 if u.length<.01:u=d.cross(Vector((1,0,0)))
 u.normalize();v=d.cross(u);verts=[]
 for p,r in [(a,r1),(b,r2)]:
  for i in range(n):verts.append(p+r*(u*math.cos(i*math.tau/n)+v*math.sin(i*math.tau/n)))
 return mesh(name,verts,[tuple(reversed(range(n))),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],mat,parent,True)

# Tapered upper torso, gentle waist, long widening robe. Asymmetric hem follows the drawing.
n=24;levels=[(.49,.308,.142),(.74,.27,.142),(1.01,.223,.13),(1.22,.198,.115),(1.43,.229,.108),(1.51,.15,.082)]
verts=[]
for row,(z,rx,ry) in enumerate(levels):
 for i in range(n):
  a=math.tau*i/n;hem=(-.025*math.cos(a)+.012*math.sin(a)) if row==0 else 0
  verts.append((rx*math.cos(a),ry*math.sin(a),z+hem))
faces=[tuple(reversed(range(n)))]+[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for k in range(len(levels)-1) for i in range(n)]+[tuple(range((len(levels)-1)*n,len(levels)*n))]
mesh('Long_Wrap_Robe',verts,faces,'robe',outline=True)
# A slim opening at the side; no armour-like panel across the torso.
panel('Robe_Overlap',[(.225,.065,1.20),(.242,.025,.95),(.312,.015,.48),(.281,.072,.49)],'strap')
for side,sgn in [('L',-1),('R',1)]:
 x=.12*sgn
 # Rounded trousers overlap slightly at articulated knee, hidden inside the robe at rest.
 loft('Trouser_Thigh_'+side,[(.51,.084,.082,x,0),(.70,.105,.10,x,0),(.965,.105,.10,x,0)],'trousers','Painter_Leg_'+side)
 loft('Trouser_Calf_'+side,[(.14,.052,.052,x,-.002),(.23,.069,.065,x,0),(.42,.088,.08,x,0),(.55,.084,.082,x,0)],'trousers','Painter_Knee_'+side)
 loft('Cloth_Shoe_'+side,[(.012,.061,.116,x,.037),(.045,.066,.13,x,.045),(.09,.06,.113,x,.028),(.16,.049,.052,x,-.014)],'boots','Painter_Foot_'+side,n=16)
 shoulder=.225*sgn;elbow=.267*sgn;wrist=.305*sgn
 loft('Upper_Sleeve_'+side,[(1.225,.087,.09,elbow,.005),(1.38,.085,.083,.24*sgn,0),(1.465,.084,.078,.228*sgn,0),(1.50,.065,.066,.212*sgn,0),(1.515,.028,.032,.18*sgn,0)],'robe','Painter_Arm_'+side)
 loft('Lower_Sleeve_'+side,[(1.035,.092,.087,wrist,.021),(1.11,.095,.088,.29*sgn,.012),(1.27,.086,.09,elbow,.005)],'robe','Painter_Elbow_'+side)
 loft('Cream_Cuff_'+side,[(1.025,.093,.088,wrist,.022),(1.070,.093,.089,.300*sgn,.018)],'ivory','Painter_Elbow_'+side,outline=False)
 parent='Painter_Wrist_R' if side=='R' else 'Painter_Elbow_L'
 loft('Hand_'+side,[(.918,.034,.033,.309*sgn,.026),(.945,.040,.035,.31*sgn,.029),(1.045,.036,.032,wrist,.023)],'face',parent,n=12,outline=False)
# Neck is short and mostly enclosed by the collar.
loft('Neck',[(1.48,.056,.053,0,0),(1.69,.057,.055,0,.005)],'face','Painter_Head',n=16,outline=False)
# Smooth oval face with a gently tapered chin. No hexagonal mask, features or heavy face outline.
loft('Face_Plane',[(1.642,.028,.034,0,.059),(1.66,.066,.049,0,.058),(1.71,.084,.060,0,.052),(1.79,.086,.063,0,.044),(1.84,.061,.045,0,.023),(1.852,.018,.02,0,.01)],'face','Painter_Head',n=20,outline=True)
# Open ivory hood: softened dome, not a helmet. Curved opening frames the face.
profiles=[(1.645,.12,.097,-.01),(1.70,.133,.104,-.014),(1.79,.126,.102,-.018),(1.855,.098,.085,-.018),(1.893,.05,.045,-.018),(1.902,.008,.008,-.018)]
verts=[];segments=20
for row,(z,rx,ry,cy) in enumerate(profiles):
 for i in range(segments+1):
  # Remove the front 100 degrees; crown closes progressively toward its top.
  opening=.77*(1-row/(len(profiles)-1))+.07
  a=math.pi/2+opening+(math.tau-2*opening)*i/segments
  verts.append((rx*math.cos(a),cy+ry*math.sin(a),z))
faces=[(k*(segments+1)+i,k*(segments+1)+i+1,(k+1)*(segments+1)+i+1,(k+1)*(segments+1)+i) for k in range(len(profiles)-1) for i in range(segments)]
hood=mesh('Soft_Open_Headcloth',verts,faces,'ivory','Painter_Head',True,False,True)
sol=hood.modifiers.new('Fine_cloth_thickness','SOLIDIFY');sol.thickness=.006;sol.offset=-1
bpy.context.view_layer.objects.active=hood;bpy.ops.object.modifier_apply(modifier=sol.name)
shell=hood.data.copy()
for v in shell.vertices:v.co+=v.normal*.0025
bm=bmesh.new();bm.from_mesh(shell);bmesh.ops.reverse_faces(bm,faces=bm.faces);bm.to_mesh(shell);bm.free()
shell.materials.clear();shell.materials.append(mats['ink']);hull=bpy.data.objects.new('Headcloth_Contour',shell);bpy.context.collection.objects.link(hull);hull.parent=hood.parent
# Free hanging headcloth tail, curved softly at the back with one asymmetric tip.
panel('Headcloth_Tail',[(-.117,-.092,1.76),(.12,-.095,1.76),(.12,-.13,1.52),(.055,-.154,1.43),(-.025,-.15,1.49),(-.104,-.124,1.48)],'ivory','Painter_Scarf',.006)
loft('Raised_Collar',[(1.55,.089,.079,0,0),(1.62,.082,.075,0,.007)],'ivory',n=16,outline=False)
# Drape follows the shoulder and chest; the hanging tip is thin rather than a slab.
panel('Ivory_Shoulder_Drape',[(-.091,.079,1.622),(.091,.084,1.603),(.082,.121,1.515),(-.018,.145,1.414),(-.296,.074,1.312),(-.252,.049,1.478)],'ivory',thickness=.006)
panel('Shoulder_Drape_Back',[(-.091,-.082,1.62),(.091,-.082,1.60),(.115,-.124,1.395),(-.237,-.087,1.477)],'ivory',thickness=-.006)
panel('Strap_Front',[(-.187,.104,1.496),(-.144,.115,1.483),(.243,.152,.969),(.200,.158,.946)],'strap',thickness=.005)
panel('Strap_Back',[(-.187,-.105,1.496),(-.144,-.115,1.483),(.245,-.147,.969),(.201,-.15,.946)],'strap',thickness=-.005)
# Bevelled satchel: one shallow rounded silhouette, proportions matching the design.
loft('Plain_Paint_Pouch',[(.752,.061,.032,.277,.115),(.765,.077,.04,.277,.114),(.96,.075,.041,.267,.104),(.977,.062,.034,.267,.103)],'bag','Painter_Bag',n=12)
panel('Bag_Flap',[(.202,.148,.972),(.332,.148,.968),(.332,.159,.902),(.211,.161,.891)],'bag','Painter_Bag',.005)
rod('Brush_Bamboo',(.312,.035,.963),(.312,.195,.47),.011,.010,'bamboo','Painter_Wrist_R')
rod('Brush_Ferrule',(.312,.195,.47),(.312,.205,.437),.016,.016,'ivory','Painter_Wrist_R')
rod('Brush_Bristles',(.312,.205,.437),(.312,.227,.39),.016,.022,'bristles','Painter_Wrist_R')
rod('Brush_Tip',(.312,.227,.39),(.312,.265,.315),.022,.001,'bristles','Painter_Wrist_R')

bpy.context.view_layer.update()
objects=[o for o in bpy.context.scene.objects if o.type=='MESH']
triangles=sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in objects)
report={'id':'CHR_PAINTER','revision':2,'height':1.902,'headHeight':.26,'headsTall':7.3,
 'shoulderHeight':1.49,'hipHeight':.94,'kneeHeight':.535,'ankleHeight':.13,
 'trianglesIncludingContour':triangles,'meshObjects':len(objects),'materials':COLORS,'pivots':list(pivots),
 'hierarchy':{k:{'parent':p,'positionBlender':v} for k,(p,v) in spec.items()},
 'animation':'Hierarchical 16-joint gait with two-link leg IK, elbow flex, foot roll, pelvis weight shift and soft cloth deformation',
 'collision':'Visual only; existing controller and puzzles unchanged.'}
(OUT/'docs/model.json').write_text(json.dumps(report,indent=2),encoding='utf8')
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'source/CHR_PAINTER.blend'))
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=str(OUT/'models/CHR_PAINTER.glb'),export_format='GLB',use_selection=True,export_animations=False,export_yup=True)
bpy.ops.export_scene.fbx(filepath=str(OUT/'models/CHR_PAINTER.fbx'),use_selection=True,object_types={'MESH','EMPTY'},apply_unit_scale=True,axis_forward='-Z',axis_up='Y',bake_anim=False,add_leaf_bones=False)
(OUT/'assets.js').write_text('// Reference-matched painter revision 2.\nwindow.ART_DAY02.models.CHR_PAINTER='+json.dumps(base64.b64encode((OUT/'models/CHR_PAINTER.glb').read_bytes()).decode())+';\n',encoding='utf8')
print('PAINTER_V2_READY '+json.dumps({'triangles':triangles,'height':1.902,'joints':len(pivots)}))
