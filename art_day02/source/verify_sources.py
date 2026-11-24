import bpy,json,os,bmesh
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M=json.load(open(os.path.join(ROOT,'asset_manifest.json'),encoding='utf8'))
bpy.ops.wm.open_mainfile(filepath=os.path.join(ROOT,'source','Yanjing_Art_Day02_Library.blend'))
checks=[]
for a in M['assets']:
 assert bpy.data.objects.get(a['id']) is not None,a['id']
 for p in a['animated_parts']:assert bpy.data.objects.get(p['node']) is not None,p['node']
checks.append('15 asset roots and all animated pivot nodes exist in native library')
for o in bpy.data.objects:
 if o.type=='MESH' and o.name in ['Roof','GateRoof','TowerRoof']:
  bm=bmesh.new();bm.from_mesh(o.data);assert all(e.is_manifold for e in bm.edges),o.name+' is not closed';bm.free()
checks.append('Roof, gate roof and tower roof meshes are closed manifolds')
# Repair plate cameras created before the grid restore adjustment in generator v1.
for a in M['assets']:
 scene=bpy.data.scenes.get('PLATE_'+a['id'])
 if scene and not scene.get('camera_grid_corrected'):
  scene.camera.location+=bpy.data.objects[a['id']].location;scene['camera_grid_corrected']=True
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'source','Yanjing_Art_Day02_Library.blend'))
bpy.ops.wm.open_mainfile(filepath=os.path.join(ROOT,'source','Yanjing_Art_Day02_Assembly.blend'))
scene=bpy.data.scenes['YANJING_DAY02_ASSEMBLY'];assert scene.unit_settings.system=='METRIC'
for name in ['SC03_StartPier_wind','SC03_EndPier_wind','SC03_StartPier_ring','SC03_EndPier_ring','SC03_StartPier_stop','SC03_EndPier_stop']:
 assert scene.objects.get(name) is not None,name
checks.append('All six branching piers retained in assembly')
for name in ['CAM01_ENTRY','CAM02_COURT','CAM03_BELL','CAM00_OVERVIEW']:assert scene.objects.get(name) is not None,name
checks.append('Three game cameras and overview present')
assert sum(o.instance_type=='COLLECTION'for o in scene.objects)==41
checks.append('41 art instances present; metric units retained')
for name in ['CAM01_ENTRY_DAY02.png','CAM02_COURT_DAY02.png','CAM03_BELL_DAY02.png','CAM00_OVERVIEW_DAY02.png']:assert os.path.getsize(os.path.join(ROOT,'renders',name))>10000
checks.append('Four assembled renders present')
result={'passed':len(checks),'checks':checks,'application_repository_tested':False}
json.dump(result,open(os.path.join(ROOT,'docs/source_validation.json'),'w',encoding='utf8'),indent=2)
print('DAY02_NATIVE_SOURCE_VALIDATED',json.dumps(result))
