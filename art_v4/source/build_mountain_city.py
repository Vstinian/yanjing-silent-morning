"""V4 real mesh foundations and distant city, all in the game's shared world coordinates.
Run: blender -b -t 4 --python art_v4/source/build_mountain_city.py
The approved image is an art-direction reference, never used as a rendered backdrop.
"""
import bpy, bmesh, json, os, math, random
from mathutils import Vector
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); REPO=os.path.dirname(ROOT)
for directory in ('models','renders','source','docs','references'): os.makedirs(os.path.join(ROOT,directory),exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=os.path.join(REPO,'art_v3/source/Yanjing_Art_V3_Library.blend'))
for asset in json.load(open(os.path.join(REPO,'art_v3/asset_manifest.json'),encoding='utf8'))['assets']:
    bpy.data.objects[asset['id']].location=(0,0,0)
bpy.context.view_layer.update()
PAL={'rock':'#A5ADA2','rock_light':'#BCC0AF','rock_dark':'#929F99','strata':'#C2BCA5','rock_ink':'#707F7C',
     'bg_wall':'#EEE0C0','bg_stone':'#F2E6CC','bg_peach':'#D7A88F','bg_wood':'#BB9386','bg_roof':'#9AAFB4',
     'bg_ink':'#8AA2A6','bg_hatch':'#A5B4B0','bg_cliff':'#B2C8CE','bg_cliff_light':'#C5D4D3','bg_cliff_dark':'#A2BCC6'}
def linear(color):
    return tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in [int(color[i:i+2],16)/255 for i in (1,3,5)])
M={}
for name,color in PAL.items():
    mat=bpy.data.materials.new('MAT_'+name); mat.diffuse_color=(*linear(color),1); mat.use_nodes=True
    nodes=mat.node_tree.nodes;nodes.clear();bs=nodes.new('ShaderNodeBsdfPrincipled');bs.inputs['Base Color'].default_value=mat.diffuse_color;bs.inputs['Roughness'].default_value=1
    output=nodes.new('ShaderNodeOutputMaterial');mat.node_tree.links.new(bs.outputs[0],output.inputs[0]);M[name]=mat
scene=bpy.data.scenes.new('YANJING_V4_MOUNTAIN_CITY_SOURCE');bpy.context.window.scene=scene;scene.unit_settings.system='METRIC'
class Asset:
    def __init__(self,name):
        self.name=name;self.col=bpy.data.collections.new(name);scene.collection.children.link(self.col)
        self.root=bpy.data.objects.new(name,None);self.col.objects.link(self.root);self.root['visual_only']=True;self.root['shared_world_coordinates']=True
    def mesh(self,name,vertices,faces,material):
        me=bpy.data.meshes.new(name);me.from_pydata(vertices,[],faces);me.update()
        bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
        ob=bpy.data.objects.new(name,me);self.col.objects.link(ob);ob.parent=self.root;me.materials.append(M[material]);return ob
    def box(self,name,p,size,material):
        x,y,z=p;a,b,c=[s/2 for s in size]
        vs=[(x+dx*a,y+dy*b,z+dz*c)for dz in (-1,1)for dy in (-1,1)for dx in (-1,1)]
        return self.mesh(name,vs,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],material)
    def line(self,name,points,radius,material):
        # Low-poly square ink tubes, baked directly to real geometry.
        vs=[];fs=[]
        for a,b in zip(points,points[1:]):
            a=Vector(a);b=Vector(b);direction=(b-a).normalized();side=direction.cross(Vector((0,0,1)))
            if side.length<.01: side=direction.cross(Vector((0,1,0)))
            side.normalize();up=direction.cross(side).normalized();base=len(vs)
            for p in (a,b):
                for s,t in ((-1,-1),(1,-1),(1,1),(-1,1)):vs.append(tuple(p+radius*(side*s+up*t)))
            fs.extend(tuple(base+i for i in f)for f in ((0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)))
        if vs:self.mesh(name,vs,fs,material)

foundation=Asset('ENV_MOUNTAIN_FOUNDATION');city=Asset('ENV_DISTANT_CITY')
def densify(poly,step=2.5):
    result=[]
    for a,b in zip(poly,poly[1:]+poly[:1]):
        n=max(1,math.ceil(math.dist(a,b)/step))
        result.extend((a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n)for i in range(n))
    return result
def cliff(asset,name,polygon,top=-.46,bottom=-52,background=False,seed=1):
    rng=random.Random(seed);poly=densify(polygon,3.2 if background else 2.5);n=len(poly)
    cx=sum(p[0]for p in poly)/n;cy=sum(p[1]for p in poly)/n
    levels=[top,top-3.5,top-9,top-17,top-29,bottom];vs=[]
    for row,z in enumerate(levels):
        for i,(x,y) in enumerate(poly):
            ray=Vector((x-cx,y-cy));ray.normalize()
            spread=0 if row==0 else row*.8+rng.uniform(-.5,.85)
            zz=z if row==0 or row==len(levels)-1 else z+rng.uniform(-1,1)
            dy=ray.y*spread
            if not background:dy=max(-.32,min(.32,dy))
            vs.append((x+ray.x*spread,y+dy,zz))
    colors=['bg_cliff','bg_cliff_light','bg_cliff_dark']if background else ['rock','rock_light','rock_dark']
    for row in range(len(levels)-1):
        for i in range(n):
            j=(i+1)%n;a=row*n+i;b=row*n+j;c=(row+1)*n+j;d=(row+1)*n+i
            material=colors[rng.choices(range(3),[7,2,1])[0]]
            corners=[Vector(vs[k])for k in(a,b,c,d)]
            midpoint=sum(corners,Vector())/4
            out=Vector((midpoint.x-cx,midpoint.y-cy,0)).normalized()
            midpoint+=out*rng.uniform(.12,.9)
            if not background:midpoint.y=max(min(p.y for p in corners)-.12,min(max(p.y for p in corners)+.12,midpoint.y))
            ob=asset.mesh(name+'_Face',corners+[midpoint],[(0,4,1),(1,4,2),(2,4,3),(3,4,0)],material)
            if row in (0,1,3):asset.line(name+'_Stratum',[vs[a],vs[b]],.015 if background else .016,'bg_hatch'if background else 'rock_ink')
            if i%2==0:
                # An edge and a parallel secondary fissure describe the long stone planes.
                p=Vector(vs[a]);q=Vector(vs[d]);normal=Vector((p.x-cx,p.y-cy,0)).normalized()*.02
                midpoint=p.lerp(q,.52)+Vector((rng.uniform(-.10,.10),rng.uniform(-.10,.10),0))
                asset.line(name+'_Fissure',[p+normal,midpoint+normal,q+normal],.012 if background else .012,'bg_ink'if background else 'rock_ink')
            if not background and row==2 and i%3==0:
                band=[Vector(vs[k])for k in(a,b,c,d)];u=band[0].lerp(band[3],.25);v=band[1].lerp(band[2],.25)
                asset.mesh(name+'_PaleSeam',[u,v,v+Vector((0,0,-.32)),u+Vector((0,0,-.32))],[(0,1,2,3)],'strata')
    asset.mesh(name+'_HiddenTop',vs[:n],[tuple(range(n))],colors[0])

# Top edge stays below the existing y=0 floor. Puzzles keep their open chasms.
cliff(foundation,'Spawn',[(-3.5,-2),(3.5,-2),(3.5,4),(-3.5,4)],seed=11)
main=[(-3.5,7),(3.5,7),(3.5,14),(10,14),(10,31.5),(13,31.5),(13,41.5),(-13,41.5),(-13,31.5),(-10,31.5),(-10,14),(-3.5,14)]
cliff(foundation,'MainCity',main,seed=19)
for x in (-8,8):cliff(foundation,'Branch_'+str(x),[(x-2.3,44.1),(x+2.3,44.1),(x+2.3,47.9),(x-2.3,47.9)],seed=int(x+40))
cliff(foundation,'BellSummit',[(-2.3,44.1),(2.3,44.1),(2.3,47.9),(4.5,47.9),(4.5,59.1),(-4.5,59.1),(-4.5,47.9),(-2.3,47.9)],seed=61)

mapping={'wall':'bg_wall','stone':'bg_stone','wood':'bg_wood','roof':'bg_roof','ink':'bg_ink','hatch':'bg_hatch','gold':'bg_peach'}
def copy_architecture(asset_id,name,x,y,base,wall_height=9.6,scale=1,depth=.8):
    for src in bpy.data.collections[asset_id].objects:
        if src.type!='MESH':continue
        parent=src.parent;skip=False
        while parent:
            if parent.name.startswith('DoorHinge'):skip=True
            parent=parent.parent
        if skip:continue
        oldmat=src.data.materials[0].name.replace('MAT_','')if src.data.materials else 'stone'
        if scale<.5 and oldmat in ('ink','hatch'):continue
        material=mapping.get(oldmat,'bg_stone')
        original=[src.matrix_world@v.co for v in src.data.vertices];vertices=[]
        for v in original:
            z=v.z
            if asset_id=='ENV_GATE_5M':
                z=z*(wall_height-4)/5.6 if z<=5.6 else wall_height+z-9.6 if z<10.5 else wall_height+(z-12.1)*.70+.1
            vertices.append((x+v.x*scale,y+v.y*depth*scale,base+z*scale))
        selected=[]
        for face in src.data.polygons:
            center=sum((original[i]for i in face.vertices),Vector())/len(face.vertices)
            if asset_id=='ENV_GATE_5M':
                if oldmat=='roof'and center.z<13.4:continue
                if oldmat=='wood'and center.z<12.1:continue
                if oldmat in ('ink','hatch')and 10.45<center.z<13.4:continue
                if oldmat=='stone'and 10.5<center.z<13.4:continue
            selected.append(face)
        if not selected:continue
        ob=city.mesh(name+'_'+oldmat,vertices,[tuple(p.vertices)for p in selected],material)
        if asset_id=='ENV_GATE_5M'and oldmat in ('stone','wall'):
            ob.data.materials.append(M['bg_peach'])
            for source_face,face in zip(selected,ob.data.polygons):
                center=sum((original[i]for i in source_face.vertices),Vector())/len(source_face.vertices)
                normal=(src.matrix_world.to_3x3()@source_face.normal).normalized()
                if abs(center.x)<2.56 and center.z<8.4 and abs(normal.y)<.60:face.material_index=1

# Reuse the actual Beijing gate geometry. Long stone bases create the Moebius scale.
copy_architecture('ENV_GATE_5M','BG_LeftGate',-20,21,-22,wall_height=32,scale=.90)
copy_architecture('ENV_GATE_5M','BG_RearGate',-20,48,-9.5,wall_height=24,scale=.65)

def arcade_z(x,start,end,deck,bottom):
    span=end-start;center=(start+end)/2;r=span*.45;spring=deck-r-1.4;segments=30;depth=2.2
    # Arch spandrel is a solid shell above a genuinely empty opening.
    for k in range(segments):
        a=math.pi*k/segments;b=math.pi*(k+1)/segments
        p=(center+r*math.cos(a),spring+r*math.sin(a));q=(center+r*math.cos(b),spring+r*math.sin(b))
        vs=[]
        for xx in (x-depth/2,x+depth/2):vs.extend([(xx,p[0],p[1]),(xx,q[0],q[1]),(xx,q[0],deck),(xx,p[0],deck)])
        city.mesh('BG_ArcadeSpandrel',vs,[(0,1,2,3),(4,7,6,5),(0,4,5,1),(2,6,7,3)],'bg_wall')
        city.mesh('BG_ArcadeInner',vs,[(0,4,5,1)],'bg_peach')
        if k%2==0:city.line('BG_ArchJoint',[(x+depth/2+.01,p[0],p[1]),(x+depth/2+.01,p[0],min(deck,p[1]+.8))],.008,'bg_ink')
    for y in (start+span*.025,end-span*.025):city.box('BG_ArcadePier',(x,y,(deck+bottom)/2),(depth,span*.09,deck-bottom),'bg_wall')
    city.box('BG_BridgeDeck',(x,center,deck+.16),(depth+.45,span,.32),'bg_stone')
    for side in (-1,1):
        xx=x+side*(depth/2+.14);city.box('BG_Parapet',(xx,center,deck+.64),(.25,span,.65),'bg_wall')
        for k in range(int(span/1.2)+1):city.box('BG_Crenel',(xx,start+k*1.2,deck+1.15),(.35,.55,.4),'bg_stone')
        city.line('BG_DeckContour',[(xx,start,deck+.38),(xx,end,deck+.38)],.012,'bg_ink')
arcade_z(-20,23,46,6.4,-50)

# Terraced remote mountains surround the city but never overlap playable ground.
for i,(x,z,w,d,top)in enumerate([(-35,15,10,18,-7),(-34,35,9,19,-2),(-35,55,11,20,1),(-29,70,12,15,4),(-12,74,14,16,-1),(1,87,14,22,-2),(-4,104,18,16,2)]):
    cliff(city,'BG_Cliff_'+str(i),[(x-w/2,z-d/2+2),(x-w/2+2,z-d/2),(x+w/2-1,z-d/2),(x+w/2,z-d/2+4),(x+w/2-1,z+d/2-1),(x-w/2+1,z+d/2)],top=top,bottom=-65,background=True,seed=100+i)
    copy_architecture('ENV_GATE_5M','BG_TerraceGate_'+str(i),x,z,top,scale=.18 if i<4 else .20)
    # Coping and a wall walk repeat the foreground's construction vocabulary.
    city.box('BG_TerraceCoping',(x,z,top-.1),(w*.36,d*.27,.24),'bg_stone')
    for side in (-1,1):
        city.box('BG_TerraceWall',(x+side*w*.18,z,top+.35),(.18,d*.27,.7),'bg_wall')
        for k in range(int(d*.27/1.1)):city.box('BG_TerraceMerlon',(x+side*w*.18,z-d*.135+.45+k*1.1,top+.83),(.24,.5,.25),'bg_stone')

scene['approved_reference']='references/approved_mountain_city.png';scene['floor_top_world_y']=0;scene['foundation_minimum_world_y']=-52
scene['projection']='Shared world geometry; all game cameras remain orthographic.'
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'source/Yanjing_Mountain_City_Editable.blend'))

# Merge only export buckets. The editable .blend above keeps separate rock planes and architectural parts.
manifest=[]
for asset in (foundation,city):
    objects=[o for o in asset.col.objects if o.type=='MESH'];buckets={}
    for ob in objects:buckets.setdefault(tuple(m.name for m in ob.data.materials),[]).append(ob)
    for mats,obs in buckets.items():
        if len(obs)>1:
            bpy.ops.object.select_all(action='DESELECT')
            for ob in obs:ob.select_set(True)
            bpy.context.view_layer.objects.active=obs[0];bpy.ops.object.join();obs[0].name=asset.name+'_'+'_'.join(mats)
    objects=[o for o in asset.col.objects if o.type=='MESH'];corners=[o.matrix_world@Vector(c)for o in objects for c in o.bound_box]
    low=[min(p[k]for p in corners)for k in range(3)];high=[max(p[k]for p in corners)for k in range(3)]
    bpy.ops.object.select_all(action='DESELECT')
    for ob in asset.col.objects:ob.select_set(True)
    bpy.context.view_layer.objects.active=asset.root
    bpy.ops.export_scene.gltf(filepath=os.path.join(ROOT,'models',asset.name+'.glb'),export_format='GLB',use_selection=True,export_extras=True,export_animations=False)
    bpy.ops.export_scene.fbx(filepath=os.path.join(ROOT,'models',asset.name+'.fbx'),use_selection=True,object_types={'MESH','EMPTY'},axis_forward='-Z',axis_up='Y',apply_unit_scale=True,bake_anim=False)
    manifest.append(dict(id=asset.name,file_glb='models/'+asset.name+'.glb',file_fbx='models/'+asset.name+'.fbx',pivot='shared-game-world-origin',bounds_blender=dict(min=low,max=high),dimensions_unity=[high[0]-low[0],high[2]-low[2],high[1]-low[1]],triangle_count_mesh_only=sum(len(p.vertices)-2 for o in objects for p in o.data.polygons),animated_parts=[],notes='Visual-only real geometry; no colliders; same orthographic projection as gameplay.',renderers=len(objects)))
json.dump(dict(version='v4-mountain-city',date='2026-11-26',units='metres',palette=PAL,assets=manifest),open(os.path.join(ROOT,'asset_manifest.json'),'w',encoding='utf8'),indent=2)
print('V4_MOUNTAIN_MODELS_READY',[(a['id'],a['triangle_count_mesh_only'])for a in manifest])
