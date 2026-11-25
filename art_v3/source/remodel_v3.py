"""Rebuild the game's architecture from the approved v3 concept. Blender 5, metres.

Keeps the original articulated prop roots; exports real meshes, not image billboards.
Run from the repository: blender -b -t 4 --python art_v3/source/remodel_v3.py
"""
import bpy, bmesh, math, json, os, random
from mathutils import Vector

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = os.path.dirname(ROOT)
for folder in ('models', 'renders', 'source', 'docs', 'references'):
    os.makedirs(os.path.join(ROOT, folder), exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=os.path.join(REPO, 'art_day02/source/Yanjing_Art_Day02_Library.blend'))
OLD = json.load(open(os.path.join(REPO, 'art_day02/asset_manifest.json'), encoding='utf8'))
PAL = dict(wall='#BCC6BB', wood='#AC7166', floor='#E8D6B8', stone='#DDD7C3',
           roof='#697F89', ink='#293E4A', paper='#F6EBD6', accent='#C66E59',
           gold='#C4A164', wind='#8FAAA2', stop='#8796A4', sky='#A6C3CF', hatch='#637985')
def lin(h):
    return tuple(v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4
                 for v in [int(h[i:i+2], 16)/255 for i in (1,3,5)])
M = {}
for key, color in PAL.items():
    m = bpy.data.materials.get('MAT_'+key) or bpy.data.materials.new('MAT_'+key)
    m.diffuse_color = (*lin(color),1); m.use_nodes = True
    m.use_backface_culling = key == 'ink'
    nodes = m.node_tree.nodes; nodes.clear()
    out = nodes.new('ShaderNodeOutputMaterial'); em = nodes.new('ShaderNodeEmission')
    em.inputs[0].default_value = (*lin(color),1)
    if key not in ('ink','hatch'):
        df = nodes.new('ShaderNodeBsdfDiffuse'); rgb = nodes.new('ShaderNodeShaderToRGB')
        ramp = nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.interpolation = 'CONSTANT'
        ramp.color_ramp.elements.remove(ramp.color_ramp.elements[1])
        for i,(p,f) in enumerate([(0,.64),(.25,.84),(.60,1)]):
            el = ramp.color_ramp.elements[0] if i == 0 else ramp.color_ramp.elements.new(p)
            el.position = p; el.color = (*(v*f for v in lin(color)),1)
        m.node_tree.links.new(df.outputs[0],rgb.inputs[0]); m.node_tree.links.new(rgb.outputs[0],ramp.inputs[0])
        m.node_tree.links.new(ramp.outputs[0],em.inputs[0])
    m.node_tree.links.new(em.outputs[0],out.inputs[0]); M[key] = m

LIB = {}; CUR = None; PARENT = None
for a in OLD['assets']:
    root = bpy.data.objects[a['id']]; root.location = (0,0,0)
    LIB[a['id']] = dict(id=a['id'], root=root, col=bpy.data.collections[a['id']],
                         parts=a['animated_parts'], pivot=a['pivot'], notes=a['notes'])

def asset(name, notes, pivot='bottom-centre'):
    global CUR, PARENT
    old = LIB[name]
    for ob in list(old['col'].objects): bpy.data.objects.remove(ob, do_unlink=True)
    root = bpy.data.objects.new(name,None); old['col'].objects.link(root)
    root['asset_id']=name; root['original_asset']=True; root['revision']='concept-v3'
    CUR = dict(id=name, root=root, col=old['col'], parts=[], pivot=pivot, notes=notes)
    LIB[name]=CUR; PARENT=root
    return root

def finish(ob,name,mat='stone'):
    ob.name=name
    for col in list(ob.users_collection): col.objects.unlink(ob)
    CUR['col'].objects.link(ob); ob.parent=PARENT; ob.data.materials.append(M[mat])
    return ob
def cube(name,p,s,mat='stone'):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p); ob=bpy.context.object; ob.dimensions=s
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return finish(ob,name,mat)
def cylinder(name,p,r,h,mat='stone',verts=16):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=h,location=p)
    return finish(bpy.context.object,name,mat)
def line(name,points,width=.008,mat='ink'):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=width; cu.bevel_resolution=0
    sp=cu.splines.new('POLY'); sp.points.add(len(points)-1)
    for v,p in zip(sp.points,points): v.co=(*p,1)
    ob=bpy.data.objects.new(name,cu); CUR['col'].objects.link(ob); ob.parent=PARENT; ob.data.materials.append(M[mat])
    return ob
def mesh(name,vs,fs,mat='stone'):
    me=bpy.data.meshes.new(name); me.from_pydata(vs,[],fs); me.update()
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    ob=bpy.data.objects.new(name,me); CUR['col'].objects.link(ob); ob.parent=PARENT; ob.data.materials.append(M[mat]); return ob
def torus(name,p,r=.18,t=.025,mat='gold',rotation=(math.pi/2,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_segments=20,minor_segments=5,major_radius=r,minor_radius=t,location=p,rotation=rotation)
    return finish(bpy.context.object,name,mat)
def part(name,p,axis,usage):
    global PARENT
    ob=bpy.data.objects.new(name,None); CUR['col'].objects.link(ob); ob.parent=CUR['root']; ob.location=p
    CUR['parts'].append(dict(node=name,axis_unity=axis,usage=usage,pivot_blender=p)); PARENT=ob; return ob
def reset():
    global PARENT
    PARENT=CUR['root']

def ridge_roof(name,z,w,d,h):
    """Closed hip-and-gable roof; ridge along X, swept eaves at four corners."""
    # Rectangular contour rings keep overhang thickness and a buildable roof volume.
    contours=[(w,d,z+.18),(w*.91,d*.83,z+.04),(w*.69,d*.47,z+h*.46),(w*.57,.12,z+h)]
    vs=[]
    for rw,rd,rz in contours:
        vs += [(-rw/2,-rd/2,rz),(rw/2,-rd/2,rz),(rw/2,rd/2,rz),(-rw/2,rd/2,rz)]
    vs += [(x,y,zz-.16) for x,y,zz in vs[:4]]
    fs=[]
    for ring in range(3):
        for j in range(4): a=ring*4+j; b=ring*4+(j+1)%4; fs.append((a,b,b+4,a+4))
    fs.append((12,13,14,15)); fs.append((16,19,18,17))
    for j in range(4): fs.append((j,16+j,16+(j+1)%4,(j+1)%4))
    mesh(name,vs,fs,'roof')
    for r in (0,1):
        pts=vs[r*4:r*4+4]; line(name+'_EaveContour_'+str(r),pts+[pts[0]],.016 if r==0 else .008)
    line(name+'_Ridge',[(-w*.30,0,z+h+.07),(w*.30,0,z+h+.07)],.045,'stone')
    for side in (-1,1):
        for k in range(1,int(w/.25)):
            x=-w/2+k*.25
            pts=[(x,side*d*.5,z+.193),(x*.91,side*d*.415,z+.053),(x*.69,side*d*.235,z+h*.46+.014),(x*.57,side*.06,z+h+.015)]
            line(name+'_Tile',pts,.0035)
        # Curled ridge ornaments, deliberately compact and architectural.
        x=side*w*.30
        line(name+'_Chiwen',[(x,0,z+h+.05),(x+side*.12,0,z+h+.32),(x+side*.04,0,z+h+.48),(x-side*.12,0,z+h+.40)],.055,'stone')
    for x in (-w*.5,w*.5):
        for y in (-d*.5,d*.5):
            line(name+'_Corner',[(x*.91,y*.83,z+.05),(x,y,z+.18),(x*1.025,y*1.025,z+.32)],.023)

def bracket_course(z,w,d):
    for side in (-1,1):
        for i in range(7):
            x=-w*.42+i*w*.14
            for level in range(3):
                cube('Dougong_'+str(level),(x,side*(d*.5+.08*level),z+.12*level),(.22+.14*level,.4+.16*level,.12),'roof' if level%2==0 else 'wood')
        cube('PaintedEaveBeam',(0,side*d*.5,z+.49),(w,.28,.25),'wood')

def timber_house(z,w,d,height):
    for x in (-w*.44,-w*.22,0,w*.22,w*.44):
        for y in (-d*.44,d*.44):
            cylinder('TimberPost',(x,y,z+height*.48),.115,height*.96,'wood')
            cube('PostStoneFoot',(x,y,z+.08),(.32,.32,.16))
    for y in (-d*.44,d*.44):
        cube('Lintel',(0,y,z+height*.83),(w,.22,.26),'wood')
        for i in range(8):
            x=-w*.4+i*w*.8/7
            cube('LatticePanel',(x,y,z+height*.55),(.44,.07,height*.37),'roof')
            for j in (-1,0,1):
                line('WindowMullion',[(x+j*.12,y-.046,z+height*.38),(x+j*.12,y-.046,z+height*.72)],.006,'wood')
    bracket_course(z+height-.65,w,d)

def masonry_marks(w,h,y):
    # Mortar is suggested in patches; the main wall remains a quiet flat color plane.
    for side in (-1,1):
        for row in range(5):
            z=.22+row*.24
            for k in range(4-row//2):
                x=side*(w*.5-.20-k*.5-(row%2)*.23)
                line('MortarPatch',[(x-.22,y,z),(x+.22,y,z)],.003,'hatch')
                line('MortarJoint',[(x,y,z),(x,y,z+.21)],.003,'hatch')
    rng=random.Random(7)
    for i in range(12):
        x=rng.uniform(-w*.47,w*.47); z=rng.uniform(.7,h-.4)
        line('HairlineCrack',[(x,y,z),(x+.04,y,z-.16),(x-.02,y,z-.24)],.0025,'hatch')

asset('ENV_WALL_4M','V3 celadon masonry, 6.2m tall with crenellations; footprint retains 4m grid.')
cube('MasonryWall',(0,0,2.8),(4,.25,5.6),'wall')
cube('StonePlinth',(0,0,.20),(4,.40,.4),'stone'); cube('ParapetCap',(0,0,5.6),(4,.42,.16),'stone')
for i in range(5):
    x=-1.6+i*.8; cube('Crenel',(x,0,5.94),(.56,.34,.58),'wall'); cube('CrenelCap',(x,0,6.25),(.62,.43,.10),'stone')
masonry_marks(4,5.6,-.132); masonry_marks(4,5.6,.132)
for side in (-1,1):
    for i in range(44):
        z=.48+i*.104
        line('WallFineHatch',[(-1.98,side*.135,z),(-1.40+(i%6)*.055,side*.135,z+.04)],.0027,'hatch')
    cube('DrainHead',(1.15,side*.23,4.8),(.22,.3,.20),'stone')
    cube('DrainMouth',(1.15,side*.389,4.78),(.12,.012,.05),'ink')

asset('ENV_GATE_5M','V3 monumental grey-brick gate: 5m clear arch, 9.6m city platform, double eaves. Retains original door hinge names.')
R=2.5; spring=5.6; H=9.6; depth=2.6
for side in (-1,1):
    cube('GateMasonryJamb',(side*3.90,0,H*.5),(2.80,depth,H),'wall')
    cube('StoneJambFoot',(side*3.90,0,.22),(2.90,depth+.16,.44),'stone')
    cube('LongBatteredButtress',(side*4.92,-depth/2-.09,4.6),(.24,.24,9.2),'wall')
    cube('StoneArchUpright',(side*2.69,-depth/2-.055,spring*.5),(.38,.18,spring),'stone')
    for i in range(14):
        z=.4+i*.37; line('JambStoneSeam',[(side*2.5,-1.46,z),(side*2.88,-1.46,z)],.004)
vs=[]; fs=[]; segments=32
for i in range(segments+1):
    x=-R+2*R*i/segments; z=spring+math.sqrt(max(0,R*R-x*x))
    vs.extend([(x,-depth/2,z),(x,depth/2,z),(x,-depth/2,H),(x,depth/2,H)])
for i in range(segments):
    a=4*i; b=a+4; fs += [(a,b,b+1,a+1),(a+2,a+3,b+3,b+2),(a,a+2,b+2,b),(a+1,b+1,b+3,a+3)]
fs += [(0,1,3,2),(4*segments,4*segments+2,4*segments+3,4*segments+1)]
mesh('ClosedArchSpandrel',vs,fs,'wall')
for face in (-1,1):
    yy=face*(depth/2+.08)
    for i in range(23):
        a=i*math.pi/23; b=(i+1)*math.pi/23
        poly=[(r*math.cos(t),yy+delta,spring+r*math.sin(t)) for delta in (-.05,.05) for r,t in [(R,a),(R,b),(R+.38,b),(R+.38,a)]]
        mesh('ArchVoussoir',poly,[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)])
    line('StrongArchContour',[(R*math.cos(i*math.pi/64),yy-.06*face,spring+R*math.sin(i*math.pi/64))for i in range(65)],.019)
# Barrel-vault contour hatches: real geometry, also visible in exported GLB/FBX.
for i in range(35):
    yy=-depth/2+.05+i*(depth-.1)/34
    line('VaultCrossContour',[(R*.998*math.cos(k*math.pi/40),yy,spring+R*.998*math.sin(k*math.pi/40))for k in range(41)],.0034,'hatch')
cube('WallWalkCap',(0,0,H+.05),(10.8,depth+.35,.18),'stone')
for i in range(12):
    x=-5.05+i*.92
    for y in (-depth/2,depth/2):
        cube('GateCrenel',(x,y,H+.38),(.62,.36,.55),'wall'); cube('GateCrenelCap',(x,y,H+.69),(.72,.45,.10),'stone')
for side in (-1,1):
    for yy in (-1,1):
        cube('DrainBeastHead',(side*4.35,yy*1.48,8.55),(.3,.42,.25),'stone')
        cube('DrainBeastMouth',(side*4.35,yy*1.7,8.50),(.16,.015,.07),'ink')
cube('BlankStonePlaque',(0,-1.45,8.99),(1.5,.12,.50),'stone')
timber_house(9.95,8.2,3.2,1.68); ridge_roof('LowerHippedRoof',11.62,9.6,4.7,1.06)
timber_house(12.14,6.8,2.8,1.42); ridge_roof('UpperHippedRoof',13.58,8.0,4.1,1.20)
for side in (-1,1):
    part('DoorHinge_'+('L' if side<0 else 'R'),(side*2.48,.88,0),'+Y','Swing +/-90 degrees; original gameplay binding retained')
    xa,xb=(-2.45,0)if side<0 else(0,2.45)
    contour=[(xa,.10),(xb,.10)]+[(xb+(xa-xb)*i/16,spring+math.sqrt(max(0,R*R-(xb+(xa-xb)*i/16)**2))-.10)for i in range(17)]
    verts=[(x-side*2.48,y,z)for y in (-.09,.09)for x,z in contour]; n=len(contour)
    faces=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n)for i in range(n)]
    mesh('ArchedDoorLeaf',verts,faces,'wood')
    for i in range(1,8):
        x=xa+(xb-xa)*i/8; top=spring+math.sqrt(max(0,R*R-x*x))-.16
        line('DoorPlank',[(x-side*2.48,-.096,.15),(x-side*2.48,-.096,top)],.006)
    for row in range(12):
        for col in range(4):
            x=xa+.30+col*.57; z=.55+row*.51
            if z<spring+math.sqrt(max(0,R*R-x*x))-.35:
                ob=cylinder('BrassGateStud',(x-side*2.48,-.115,z),.045,.03,'gold',10); ob.rotation_euler[0]=math.pi/2
    x=-side*1.95
    ob=cylinder('DoorRingBoss',(x,-.13,3.25),.17,.06,'gold'); ob.rotation_euler[0]=math.pi/2
    torus('DoorRing',(x,-.19,3.05),.16,.022)
reset()
for face in (-1,1):
    y=face*1.315
    for side in (-1,1):
        for i in range(108):
            z=.55+i*.080; x0=side*3.05; x1=side*(4.85 if face<0 else 4.50)
            line('GateMasonryHatch',[(x0,y,z),(x1,y,z+.045)],.0027,'hatch')
    for i in range(18):
        x=-5.1+i*.6
        line('BaseCourseJoint',[(x,y,.06),(x,y,.42)],.004,'hatch')

asset('ENV_ROOF_5M','V3 grey-tile hip-and-gable roof, weighted eave contours.', 'attachment plane centre')
ridge_roof('StandaloneRoof',0,5,2.8,1.05)

asset('ENV_COLUMN_3M','V3 faded vermilion timber post and limestone column base.')
cylinder('ColumnFoot',(0,0,.14),.34,.28); cylinder('Column',(0,0,1.61),.20,2.66,'wood')
cube('Capital',(0,0,2.97),(.58,.58,.16),'roof')
for i in range(32):
    z=.35+i*.076; line('ColumnContour',[(.201*math.cos(a),.201*math.sin(a),z)for a in [math.pi+j*.06 for j in range(26)]],.0027,'hatch')

asset('ENV_FLOOR_4M','V3 warm stone paving, 4m module; unchanged top-pivot and collision footprint.','top-surface centre')
cube('PavingSlab',(0,0,-.16),(4,4,.32),'floor')
for y in (-1,0,1): line('StonePavingJoint',[(-2,y,.006),(2,y,.006)],.004,'hatch')
for row in range(4):
    for x in (-1,1):
        xx=x+(.35 if row%2 else 0); line('StaggeredPavingJoint',[(xx,row-2,.006),(xx,row-1,.006)],.004,'hatch')
asset('ENV_STEP_4M','V3 warm limestone stair module.')
cube('Step',(0,0,.1),(4,.6,.2)); line('StairNosing',[(-2,-.3,.203),(2,-.3,.203)],.012)

# Rebuild the bell tower, retaining a genuinely hollow bell and its suspension pivot.
oldcol=LIB['ENV_BELLTOWER']['col']; bellparts=[]
pivot=bpy.data.objects.get('TowerBell_Pivot')
def under(ob, ancestor):
    p=ob.parent
    while p:
        if p==ancestor: return True
        p=p.parent
    return False
for ob in list(oldcol.objects):
    if ob==pivot or (pivot and under(ob,pivot)):
        cp=ob.copy()
        if ob.data: cp.data=ob.data.copy()
        bellparts.append((ob.name,ob.parent.name if ob.parent else '',ob==pivot,cp))
asset('ENV_BELLTOWER','V3 double-eaved Beijing bell pavilion; open lower hall keeps the ringing target readable.')
cube('TowerBase',(0,0,.22),(8.0,6.3,.44),'stone')
for x in (-3.15,3.15):
    for y in (-2.4,2.4):
        cylinder('TowerTimberColumn',(x,y,3.0),.22,5.55,'wood'); cylinder('TowerColumnFoot',(x,y,.52),.40,.24)
for y in (-2.4,2.4): cube('TowerPaintedBeam',(0,y,5.6),(7.2,.38,.40),'wood')
for x in (-3.15,3.15): cube('TowerSideBeam',(x,0,5.6),(.38,5.2,.40),'wood')
bracket_course(5.6,7.2,4.8); ridge_roof('TowerLowerRoof',6.18,9.1,7.0,1.18)
timber_house(6.9,5.8,3.5,1.45); ridge_roof('TowerUpperRoof',8.45,7.6,5.4,1.25)
mapping={name:cp for name,parent,is_pivot,cp in bellparts}
for name,parent,is_pivot,cp in bellparts:
    CUR['col'].objects.link(cp); cp.parent=mapping.get(parent,CUR['root']); cp.name=name
    if is_pivot: cp.location=(0,0,5.6); cp.name='TowerBell_Pivot'
CUR['parts']=[dict(node='TowerBell_Pivot',axis_unity='+X',usage='Gentle strike; original gameplay binding retained',pivot_blender=[0,0,5.6])]
for i in range(3): cube('TowerFrontStep',(0,-3.35-i*.28,.07*(3-i)),(4,.55,.14*(3-i)),'stone')

# Macro edges are stronger than material marks; internal details stay fine.
for item in LIB.values():
    CUR=item
    if item['root'].get('revision') != 'concept-v3': continue
    for ob in list(item['col'].objects):
        if ob.type!='MESH' or ob.name.startswith(('Brass','DoorRing','TowerBell')): continue
        bpy.context.view_layer.update(); PARENT=ob.parent
        normals={tuple(sorted(e.vertices)):[] for e in ob.data.edges}
        for face in ob.data.polygons:
            for key in face.edge_keys: normals[tuple(sorted(key))].append(face.normal)
        longest=max(ob.dimensions)
        for edge in ob.data.edges:
            ns=normals[tuple(sorted(edge.vertices))]
            if len(ns)==2 and ns[0].dot(ns[1])>.62: continue
            a=ob.matrix_local@ob.data.vertices[edge.vertices[0]].co; b=ob.matrix_local@ob.data.vertices[edge.vertices[1]].co
            length=(a-b).length
            width=.006 if length<.65 else .010
            if 'Masonry' in ob.name or 'Arch' in ob.name or 'Roof' in ob.name: width=.014 if length>1.5 else .007
            line('StructuralContour',[a,b],width)
    reset()

# Collapse material/part buckets: many construction details, few renderers / draw calls.
for item in LIB.values():
    curves=[ob for ob in item['col'].objects if ob.type=='CURVE']
    if curves:
        bpy.ops.object.select_all(action='DESELECT')
        for ob in curves: ob.select_set(True)
        bpy.context.view_layer.objects.active=curves[0]; bpy.ops.object.convert(target='MESH')
    buckets={}
    for ob in list(item['col'].objects):
        if ob.type!='MESH': continue
        key=(ob.parent,tuple(m.name for m in ob.data.materials)); buckets.setdefault(key,[]).append(ob)
    for (parent,mats),objects in buckets.items():
        # Preserve Nose for orientation detection, symbols for sign-front detection.
        special=[o for o in objects if o.name=='Nose' or o.name.startswith('Symbol_')]
        objects=[o for o in objects if o not in special]
        if len(objects)>1:
            bpy.ops.object.select_all(action='DESELECT')
            for ob in objects: ob.select_set(True)
            bpy.context.view_layer.objects.active=objects[0]; bpy.ops.object.join()
            objects[0].name='V3_'+parent.name+'_'+'_'.join(mats)

scene=bpy.data.scenes.new('YANJING_V3_MODEL_LIBRARY'); bpy.context.window.scene=scene
for item in LIB.values(): scene.collection.children.link(item['col'])
scene.unit_settings.system='METRIC'; scene.render.engine='BLENDER_EEVEE'
scene.render.resolution_x=1800; scene.render.resolution_y=1500; scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'; scene.view_settings.view_transform='Standard'
scene.world=bpy.data.worlds.new('V3_QuietSky'); scene.world.use_nodes=True; scene.world.node_tree.nodes['Background'].inputs[0].default_value=(*lin(PAL['sky']),1)
sun=bpy.data.lights.new('V3_MorningSun','SUN'); sun.energy=2.5; lo=bpy.data.objects.new('V3_MorningSun',sun); scene.collection.objects.link(lo); lo.rotation_euler=(.45,-.4,-.5)
camera_data=bpy.data.cameras.new('V3_AssetCamera'); cam=bpy.data.objects.new('V3_AssetCamera',camera_data); scene.collection.objects.link(cam); cam.data.type='ORTHO'; scene.camera=cam

manifest=[]
for i,item in enumerate(LIB.values()):
    root=item['root']; root.location=(0,0,0); bpy.context.view_layer.update()
    meshobs=[o for o in item['col'].objects if o.type=='MESH']
    corners=[o.matrix_world@Vector(c)for o in meshobs for c in o.bound_box]
    low=[min(c[j]for c in corners)for j in range(3)]; high=[max(c[j]for c in corners)for j in range(3)]
    dims=[high[0]-low[0],high[2]-low[2],high[1]-low[1]]
    for o in scene.objects:
        if o.type=='MESH': o.hide_render=o not in meshobs
    scale=max(dims[0],dims[1]*1.12,dims[2])*1.28
    front=1 if item['id']=='CHR_STONE_LION' else -1
    cam.location=(scale*.58,front*scale*.95,scale*.50); target=Vector((0,0,dims[1]*.47)); cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler(); cam.data.ortho_scale=scale
    if item['id'] in ('ENV_GATE_5M','ENV_WALL_4M','ENV_BELLTOWER','CHR_STONE_LION'):
        scene.render.filepath=os.path.join(ROOT,'renders',item['id']+'.png'); bpy.ops.render.render(write_still=True)
    tris=sum(len(p.vertices)-2 for o in meshobs for p in o.data.polygons)
    manifest.append(dict(id=item['id'],file_glb='models/'+item['id']+'.glb',file_fbx='models/'+item['id']+'.fbx',pivot=item['pivot'],bounds_blender=dict(min=low,max=high),dimensions_unity=dims,triangle_count_mesh_only=tris,animated_parts=item['parts'],notes=item['notes'],renderers=len(meshobs)))
for i,item in enumerate(LIB.values()):
    item['root'].location=((i%4)*18,(i//4)*16,0)
    for ob in item['col'].objects: ob.hide_render=False
cam.location=(48,-45,42); cam.rotation_euler=(Vector((22,22,3))-cam.location).to_track_quat('-Z','Y').to_euler(); cam.data.ortho_scale=85
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'source','Yanjing_Art_V3_Library.blend'))

# Portable PBR colors in GLB/FBX; fine contours and local hatches are real geometry.
for mat in M.values():
    color=tuple(mat.diffuse_color); nodes=mat.node_tree.nodes; nodes.clear()
    bs=nodes.new('ShaderNodeBsdfPrincipled'); bs.inputs['Base Color'].default_value=color; bs.inputs['Roughness'].default_value=1
    out=nodes.new('ShaderNodeOutputMaterial'); mat.node_tree.links.new(bs.outputs[0],out.inputs[0])
for item in LIB.values():
    bpy.ops.object.select_all(action='DESELECT'); item['root'].location=(0,0,0)
    for ob in item['col'].objects: ob.select_set(True)
    bpy.context.view_layer.objects.active=item['root']; bpy.context.view_layer.update()
    bpy.ops.export_scene.gltf(filepath=os.path.join(ROOT,'models',item['id']+'.glb'),export_format='GLB',use_selection=True,export_extras=True,export_animations=False)
    bpy.ops.export_scene.fbx(filepath=os.path.join(ROOT,'models',item['id']+'.fbx'),use_selection=True,object_types={'MESH','EMPTY'},axis_forward='-Z',axis_up='Y',apply_unit_scale=True,bake_anim=False)
json.dump(dict(version='concept-v3-remodel',date='2026-11-26',units='metres',export_coordinate='Y up; source Blender Z up',palette=PAL,assets=manifest,source='source/Yanjing_Art_V3_Library.blend'),open(os.path.join(ROOT,'asset_manifest.json'),'w',encoding='utf8'),ensure_ascii=False,indent=2)
print('V3_MODELS_READY',len(manifest),'gate height',next(a['dimensions_unity'][1]for a in manifest if a['id']=='ENV_GATE_5M'))
