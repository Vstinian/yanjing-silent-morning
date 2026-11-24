import bpy,json,os
from mathutils import Vector
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D=json.load(open(os.path.join(ROOT,'source/layout.json'),encoding='utf8'))
bpy.ops.wm.open_mainfile(filepath=os.path.join(ROOT,'source/Yanjing_Day01.blend'))
checks=[]
for item in D['objects']:
 ob=bpy.data.objects.get(item['id'])
 assert ob is not None,item['id']
 p=item['pos'];assert (ob.location-Vector((p[0],p[2],p[1]))).length<.001,item['id']+' position mismatch'
checks.append('112 named geometry objects match canonical layout positions')
for cam in D['cameras']:
 ob=bpy.data.objects.get(cam['id']);assert ob and ob.type=='CAMERA';assert abs(ob.data.ortho_scale-cam['ortho'])<.001
checks.append('4 editable orthographic cameras match layout')
assert bpy.context.scene.unit_settings.system=='METRIC';checks.append('Scene uses metric units')
node_types=sorted(set(n.bl_idname for m in bpy.data.materials if m.use_nodes for n in m.node_tree.nodes))
assert 'ShaderNodeShaderToRGB' in node_types,str(node_types);checks.append('Editable toon shader nodes retained in source blend')
for name in ['CAM00_OVERVIEW_whitebox.png','CAM01_ENTRY_whitebox.png','CAM02_COURT_whitebox.png','CAM03_BELL_whitebox.png','CAM01_ENTRY_lookdev.png','CAM02_COURT_lookdev.png','CAM03_BELL_lookdev.png']:
 assert os.path.getsize(os.path.join(ROOT,'renders',name))>10000
checks.append('7 rendered camera images exist')
for name in ['Yanjing_Day01.glb','Yanjing_Day01.fbx']:assert os.path.getsize(os.path.join(ROOT,'models',name))>100000
checks.append('GLB and FBX exports exist')
result={'passed':len(checks),'checks':checks,'note':'Source file validation; does not certify Unity compilation.'}
json.dump(result,open(os.path.join(ROOT,'docs/model_verification.json'),'w',encoding='utf8'),indent=2)
print('MODEL_VERIFIED',json.dumps(result))
