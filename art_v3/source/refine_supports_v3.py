"""Incremental repair for sources generated before the timber bracket height adjustment."""
import bpy,os,json
from mathutils import Vector
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.open_mainfile(filepath=os.path.join(ROOT,'source/Yanjing_Art_V3_Library.blend'))
scene=bpy.data.scenes['YANJING_V3_MODEL_LIBRARY']; bpy.context.window.scene=scene
manifest=json.load(open(os.path.join(ROOT,'asset_manifest.json'),encoding='utf8'))
if not scene.get('v3_bracket_height_corrected'):
    for asset,houses in [('ENV_GATE_5M',[(9.95,8.2,3.2,1.68),(12.14,6.8,2.8,1.42)]),('ENV_BELLTOWER',[(6.9,5.8,3.5,1.45)])]:
        col=bpy.data.collections[asset]; root=bpy.data.objects[asset]; root.location=(0,0,0); bpy.context.view_layer.update()
        regions=[]
        for z,w,d,h in houses:
            start=z+h*.87; shift=h*.13-.65
            for side in (-1,1):
                for i in range(7):
                    x=-w*.42+i*w*.14
                    for level in range(3):
                        center=(x,side*(d*.5+.08*level),start+.12*level); size=(.22+.14*level,.4+.16*level,.12)
                        regions.append((center,size,shift))
                regions.append(((0,side*d*.5,start+.49),(w,.28,.25),shift))
        moved=0
        for ob in col.objects:
            if ob.type!='MESH': continue
            vertices=ob.data.vertices; neighbors=[[]for v in vertices]
            for edge in ob.data.edges:
                a,b=edge.vertices; neighbors[a].append(b); neighbors[b].append(a)
            visited=set(); local=ob.matrix_world; inverse=local.inverted()
            for first in range(len(vertices)):
                if first in visited: continue
                stack=[first]; visited.add(first); component=[]
                while stack:
                    idx=stack.pop(); component.append(idx)
                    for adjacent in neighbors[idx]:
                        if adjacent not in visited: visited.add(adjacent); stack.append(adjacent)
                coords=[local@vertices[j].co for j in component]
                lo=[min(p[k]for p in coords)for k in range(3)]; hi=[max(p[k]for p in coords)for k in range(3)]
                for center,size,shift in regions:
                    if all(lo[k]>=center[k]-size[k]/2-.022 and hi[k]<=center[k]+size[k]/2+.022 for k in range(3)):
                        for idx,p in zip(component,coords): vertices[idx].co=inverse@(p+Vector((0,0,shift)))
                        moved+=1; break
            ob.data.update()
        print('V3_SUPPORT_COMPONENTS_REFINED',asset,moved)
    scene['v3_bracket_height_corrected']=True
    for i,a in enumerate(manifest['assets']): bpy.data.objects[a['id']].location=((i%4)*18,(i//4)*16,0)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'source/Yanjing_Art_V3_Library.blend'))
# Re-export with an explicit object-only override to avoid selected source-scene extras.
for a in manifest['assets']:
    root=bpy.data.objects[a['id']]; root.location=(0,0,0)
for a in manifest['assets']:
    col=bpy.data.collections[a['id']]
    if a['id'] in ('ENV_GATE_5M','ENV_BELLTOWER'):
        for ob in scene.objects:
            if ob.type=='MESH': ob.hide_render=ob not in list(col.objects)
        scale=max(a['dimensions_unity'][0],a['dimensions_unity'][1]*1.12,a['dimensions_unity'][2])*1.28
        cam=scene.camera; cam.location=(scale*.58,-scale*.95,scale*.5); cam.rotation_euler=(Vector((0,0,a['dimensions_unity'][1]*.47))-cam.location).to_track_quat('-Z','Y').to_euler(); cam.data.ortho_scale=scale
        scene.render.filepath=os.path.join(ROOT,'renders',a['id']+'.png'); bpy.ops.render.render(write_still=True)
for mat in bpy.data.materials:
    if not mat.name.startswith('MAT_'): continue
    color=tuple(mat.diffuse_color); mat.use_nodes=True; nodes=mat.node_tree.nodes; nodes.clear(); bs=nodes.new('ShaderNodeBsdfPrincipled'); bs.inputs['Base Color'].default_value=color; bs.inputs['Roughness'].default_value=1; out=nodes.new('ShaderNodeOutputMaterial'); mat.node_tree.links.new(bs.outputs[0],out.inputs[0])
for a in manifest['assets']:
    col=bpy.data.collections[a['id']]; selected=list(col.objects)
    # Every view-layer object must be deselected, including hidden or non-target objects.
    for ob in scene.objects: ob.select_set(False)
    for ob in selected: ob.select_set(True)
    bpy.context.view_layer.objects.active=bpy.data.objects[a['id']]; bpy.context.view_layer.update()
    bpy.ops.export_scene.gltf(filepath=os.path.join(ROOT,a['file_glb']),export_format='GLB',use_selection=True,export_extras=True,export_animations=False)
    bpy.ops.export_scene.fbx(filepath=os.path.join(ROOT,a['file_fbx']),use_selection=True,object_types={'MESH','EMPTY'},axis_forward='-Z',axis_up='Y',apply_unit_scale=True,bake_anim=False)
print('V3_REFINEMENT_EXPORTED')
