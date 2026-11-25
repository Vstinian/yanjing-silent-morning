import bpy,os,json
from mathutils import Vector
from mathutils.bvhtree import BVHTree
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));REPO=os.path.dirname(ROOT)
bpy.ops.wm.open_mainfile(filepath=os.path.join(ROOT,'source/Yanjing_Mountain_City_Editable.blend'))
def tree_for(asset):
    vertices=[];faces=[]
    for ob in bpy.data.collections[asset].objects:
        if ob.type!='MESH':continue
        start=len(vertices);vertices.extend(ob.matrix_world@v.co for v in ob.data.vertices)
        faces.extend(tuple(start+i for i in face.vertices)for face in ob.data.polygons)
    return BVHTree.FromPolygons(vertices,faces),vertices
checks=[]
tree,vertices=tree_for('ENV_MOUNTAIN_FOUNDATION')
assert max(v.z for v in vertices)<-.45 and min(v.z for v in vertices)<=-52
checks.append('Foundation remains below the original ground plane and reaches 52m down')
for x,z in [(0,1),(0,10),(5,22),(4,35),(0,53)]:
    hit=tree.ray_cast(Vector((x,z,2)),Vector((0,0,-1)),60)[0]
    assert hit is not None and abs(hit.z+.46)<.02,(x,z,hit)
checks.append('Existing terrace footprints retain their original top elevation')
for x,z in [(0,5.5),(-8,43),(0,43),(8,43)]:
    assert tree.ray_cast(Vector((x,z,1)),Vector((0,0,-1)),50)[0]is None,(x,z)
checks.append('All four bridge gaps remain actual deep empty chasms')
background,_=tree_for('ENV_DISTANT_CITY')
for x,z in [(0,1),(0,10),(-6,22),(6,23),(0,36.5),(-8,43),(0,43),(8,43),(0,53)]:
    assert background.ray_cast(Vector((x,z,0)),Vector((0,0,1)),60)[0]is None,(x,z)
checks.append('Distant city geometry does not intrude into playable spaces above the floor')
layout=json.load(open(os.path.join(ROOT,'scene_placements.json'),encoding='utf8'));old=json.load(open(os.path.join(REPO,'art_v3/scene_placements.json'),encoding='utf8'))
assert layout['cameras']==old['cameras']
checks.append('Foreground and distant city use unchanged shared orthographic camera transforms')
source=json.load(open(os.path.join(REPO,'source/layout.json'),encoding='utf8'));native=json.load(open(os.path.join(REPO,'unity/Assets/ArtDay01/layout.json'),encoding='utf8'))
assert source['objects']==native['objects']
checks.append('Browser and Unity keep identical authoritative collision and gameplay geometry')
result=dict(date='2026-11-26',passed=len(checks),checks=checks)
json.dump(result,open(os.path.join(ROOT,'docs/native_validation.json'),'w',encoding='utf8'),indent=2)
print('V4_NATIVE_VALIDATED',json.dumps(result))
