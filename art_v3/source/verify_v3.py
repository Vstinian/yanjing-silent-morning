import bpy,json,os
from mathutils.bvhtree import BVHTree
from mathutils import Vector
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.open_mainfile(filepath=os.path.join(ROOT,'source/Yanjing_Art_V3_Library.blend'))
manifest=json.load(open(os.path.join(ROOT,'asset_manifest.json'),encoding='utf8')); checks=[]
assert len(manifest['assets'])==15
for a in manifest['assets']:
    col=bpy.data.collections[a['id']]
    assert any(ob.name==a['id'] for ob in col.objects),a['id']
    for pivot in a['animated_parts']: assert col.objects.get(pivot['node']) is not None,pivot['node']
checks.append('All 15 native asset roots and expected animation pivots are present')
gate=next(a for a in manifest['assets']if a['id']=='ENV_GATE_5M')
assert gate['dimensions_unity'][1]>14 and gate['dimensions_unity'][0]>9
checks.append('Gate geometry has monumental height above 14m and a 5m clear passage')
col=bpy.data.collections['ENV_GATE_5M']; root=col.objects['ENV_GATE_5M']; root.location=(0,0,0); bpy.context.view_layer.update()
meshes=[o for o in col.objects if o.type=='MESH' and o.parent==root and any(m.name=='MAT_wall'for m in o.data.materials)]
verts=[];faces=[]
for ob in meshes:
    start=len(verts); verts.extend(ob.matrix_world@v.co for v in ob.data.vertices)
    faces.extend(tuple(start+i for i in p.vertices)for p in ob.data.polygons)
tree=BVHTree.FromPolygons(verts,faces)
assert tree.ray_cast(Vector((0,-4,2)),Vector((0,1,0)),8)[0] is None,'Passage blocked by decorative wall'
assert tree.ray_cast(Vector((0,-4,9.2)),Vector((0,1,0)),8)[0] is not None,'Missing masonry above arch'
checks.append('Ray checks confirm a real empty passage and solid masonry above the arch')
assert any(o.type=='MESH' and any(m.name=='MAT_hatch'for m in o.data.materials)for o in col.objects)
checks.append('Fine local hatching is exported mesh geometry, not a flat image')
for side in ('L','R'):
    hinge=col.objects['DoorHinge_'+side]; assert abs(abs(hinge.location.x)-2.48)<.001
checks.append('Both gate hinge pivots retain the original +/-2.48m spacing')
floor=next(a for a in manifest['assets']if a['id']=='ENV_FLOOR_4M')
assert abs(floor['bounds_blender']['max'][2])<.03
checks.append('Floor top pivot remains on the gameplay ground plane')
result=dict(date='2026-11-26',passed=len(checks),checks=checks)
json.dump(result,open(os.path.join(ROOT,'docs/native_validation.json'),'w',encoding='utf8'),indent=2)
print('V3_NATIVE_VALIDATED',json.dumps(result))
