"""Editable textured 3D foreground with packed camera-registered painted plates."""
import bpy,json,os
from mathutils import Vector
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));REPO=os.path.dirname(ROOT)
bpy.ops.wm.open_mainfile(filepath=os.path.join(REPO,'art_v4/source/Yanjing_V4_Game_Assembly.blend'))
scene=bpy.context.scene;scene.name='YANJING_V5_PAINTED_CITY_REVIEW'
layout=json.load(open(os.path.join(ROOT,'scene_placements.json'),encoding='utf8'))
manifest=json.load(open(os.path.join(ROOT,'asset_manifest.json'),encoding='utf8'))
old=bpy.data.objects.get('ENV_DISTANT_CITY.001')
for ob in scene.objects:
    if ob.get('asset_id')=='ENV_DISTANT_CITY':ob.hide_render=True;ob.hide_viewport=True
images=[];planes=[]
for index,frame in enumerate(manifest['frames']):
    image=bpy.data.images.load(os.path.join(REPO,frame['src']),check_existing=True);image.pack();images.append(image)
    camera=next(o for o in scene.objects if o.type=='CAMERA'and o.name.startswith(layout['cameras'][index]['id']))
    camera.data.sensor_fit='VERTICAL';camera.data.ortho_scale=layout['cameras'][index]['ortho']/1.6
    height=camera.data.ortho_scale;width=height*image.size[0]/image.size[1]
    mesh=bpy.data.meshes.new('RegisteredPlateMesh_'+str(index));mesh.from_pydata([(-width/2,-height/2,0),(width/2,-height/2,0),(width/2,height/2,0),(-width/2,height/2,0)],[],[(0,1,2,3)]);mesh.update()
    uv=mesh.uv_layers.new(name='CameraUV')
    for loop,coord in zip(mesh.loops,[(0,0),(1,0),(1,1),(0,1)]):uv.data[loop.index].uv=coord
    plane=bpy.data.objects.new('PaintedPlate_CAM0'+str(index+1),mesh);scene.collection.objects.link(plane);plane.parent=camera;plane.location=(0,0,-180)
    material=bpy.data.materials.new('V5_PaintedPlate_'+str(index));material.use_nodes=True;nodes=material.node_tree.nodes;nodes.clear()
    tex=nodes.new('ShaderNodeTexImage');tex.image=image;emission=nodes.new('ShaderNodeEmission');out=nodes.new('ShaderNodeOutputMaterial')
    material.node_tree.links.new(tex.outputs['Color'],emission.inputs['Color']);material.node_tree.links.new(emission.outputs[0],out.inputs[0]);mesh.materials.append(material)
    plane.hide_render=index!=0;planes.append(plane)
rock=bpy.data.images.load(os.path.join(ROOT,'textures/cliff_ink.png'),check_existing=True);rock.pack()
for material in bpy.data.materials:
    if not material.name.startswith(('MAT_rock','MAT_strata')):continue
    material.use_nodes=True;nodes=material.node_tree.nodes;nodes.clear();geometry=nodes.new('ShaderNodeNewGeometry');scale=nodes.new('ShaderNodeVectorMath');scale.operation='SCALE';scale.inputs[3].default_value=.13
    tex=nodes.new('ShaderNodeTexImage');tex.image=rock;tex.projection='BOX';tex.projection_blend=.15
    surface=nodes.new('ShaderNodeBsdfPrincipled');surface.inputs['Roughness'].default_value=1;out=nodes.new('ShaderNodeOutputMaterial')
    material.node_tree.links.new(geometry.outputs['Position'],scale.inputs[0]);material.node_tree.links.new(scale.outputs['Vector'],tex.inputs['Vector']);material.node_tree.links.new(tex.outputs['Color'],surface.inputs['Base Color']);material.node_tree.links.new(surface.outputs[0],out.inputs[0])
for ob in scene.objects:
    if ob.type=='CAMERA':ob.data.sensor_fit='VERTICAL'
scene.camera=planes[0].parent
scene['review_note']='Painted background plates are registered to three fixed gameplay cameras. Foreground remains editable 3D. Run the packed switch_v5_camera.py text to switch review views.'
script=bpy.data.texts.new('switch_v5_camera.py');script.write('import bpy\nINDEX=0  # 0 entry, 1 courtyard, 2 bell\ns=bpy.context.scene\nfor o in s.objects:\n if o.name.startswith("PaintedPlate_CAM"):\n  selected=o.name=="PaintedPlate_CAM0"+str(INDEX+1)\n  o.hide_render=not selected\n  if selected:s.camera=o.parent\nfor o in s.objects:\n if "visible_camera_mask"in o and o.get("asset_id")!="ENV_DISTANT_CITY":o.hide_render=not bool(o["visible_camera_mask"]&(1<<INDEX))\n')
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'source/Yanjing_V5_Painted_City.blend'))
print('V5_PAINTED_REVIEW_SCENE_READY',len(planes),'packed plates plus rock texture')
