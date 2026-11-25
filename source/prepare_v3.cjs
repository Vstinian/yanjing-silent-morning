// Prepare the approved v3 meshes for both runtimes. No gameplay coordinates change.
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),art=path.join(root,'art_v3');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const write=(p,s)=>{const f=path.join(root,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,s);};
const manifest=JSON.parse(read('art_v3/asset_manifest.json'));
const layout=JSON.parse(read('art_day02/scene_placements.json'));
layout.version='concept-v3-remodel'; layout.palette=manifest.palette;
layout.cameras=[
 {id:'CAM01_ENTRY',position:[13,10,-20],target:[0,5.8,9.5],ortho:35},
 {id:'CAM02_COURT',position:[22,20,3],target:[0,6.6,24],ortho:40},
 {id:'CAM03_BELL',position:[25,20,21],target:[0,4,46],ortho:40},
 {id:'CAM00_OVERVIEW',position:[48,55,-15],target:[0,3,28],ortho:90}
];
for(const p of layout.placements){
 p.visible_camera_mask=15;
 if(p.id==='SC01_EntryFrame')p.visible_camera_mask=8;
 if(p.id==='SC01_ExitFrame')p.visible_camera_mask=9;
 if(p.id==='SC02_ExitGate'||p.id.startsWith('SC02_BackWall'))p.visible_camera_mask=10;
 // The camera is outside the positive-X wall. Cut only its art, never its collider.
 if(p.id.startsWith('SC02_SideWall_13')||p.id.startsWith('SC03_SideWall_13'))p.visible_camera_mask=8;
 if(p.asset==='ENV_WALL_4M'&&p.position_unity[0]>0&&Math.abs(p.rotation_blender_z)>1)p.visible_camera_mask=8;
}
for(const id of ['SC01_ExitFrame','SC02_ExitGate']){
 const gate=layout.placements.find(p=>p.id===id);
 for(const side of[-1,1])layout.placements.push({id:'GUARD_'+id+'_'+side,asset:'CHR_STONE_LION',position_unity:[side*3.8,0,gate.position_unity[2]-2.4],scale_blender:[1.0,1.0,1.0],rotation_blender_z:Math.PI,visible_camera_mask:gate.visible_camera_mask});
}
layout.static_review_only=false;
layout.camera_policy={description:'Per-instance bit mask, 1 << camera index. Foreground art is hidden to retain puzzle visibility; colliders and gameplay states remain authoritative.'};
write('art_v3/scene_placements.json',JSON.stringify(layout,null,2));
write('source/art_layout.js','window.YANJING_ART_LAYOUT='+JSON.stringify(layout)+';');
const models={};for(const a of manifest.assets)models[a.id]=fs.readFileSync(path.join(art,a.file_glb)).toString('base64');
write('art_v3/source/assets_data.js','window.ART_DAY02='+JSON.stringify({manifest,models})+';');

for(const a of manifest.assets){const dest=path.join(root,'unity/Assets/ArtV3/Models',a.id+'.fbx');fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(art,a.file_fbx),dest);}
write('unity/Assets/ArtV3/scene_placements.json',JSON.stringify(layout,null,2));
write('unity/Assets/ArtV3/asset_manifest.json',JSON.stringify(manifest,null,2));
let importer=read('unity/Assets/Editor/Day02ModelImporter.cs').replaceAll('Day02ModelImporter','ArtV3ModelImporter').replaceAll('Assets/ArtDay02/','Assets/ArtV3/');
write('unity/Assets/Editor/ArtV3ModelImporter.cs',importer);
let builder=read('unity/Assets/Editor/BuildDay02.cs')
 .replaceAll('BuildDay02','BuildArtV3').replaceAll('Assets/ArtDay02/','Assets/ArtV3/')
 .replaceAll('BuildDay01.CreateSceneOnly()','BuildDay01.CreateSceneInMemory()')
 .replaceAll('Day02Surface','ArtV3Surface').replaceAll('Day02_','ArtV3_')
 .replaceAll('Day 02 scene','V3 remodeled scene').replaceAll('Yanjing_Day02.exe','Yanjing_ArtV3.exe')
 .replaceAll('DAY02_BUILD_SUCCESS','V3_BUILD_SUCCESS').replaceAll('DAY02_SCENE_READY','V3_SCENE_READY')
 .replaceAll('DAY02_ART','ART_V3').replaceAll('Day02_Yanjing.unity','Yanjing_ArtV3.unity')
 .replaceAll('validation/unity','validation/v3-unity');
const oldPalette=/static Dictionary<string,string> palette=new Dictionary<string,string>\{[^;]+;/;
const palette={...manifest.palette,sand:manifest.palette.floor};
builder=builder.replace(oldPalette,'static Dictionary<string,string> palette=new Dictionary<string,string>{'+Object.entries(palette).map(([k,v])=>'{"'+k+'","'+v+'"}').join(',')+'};');
builder=builder.replace('public float rotation_blender_z;','public float rotation_blender_z;public int visible_camera_mask;');
builder=builder.replace('public Placement[]placements;','public Placement[]placements;public CameraInfo[]cameras;');
builder=builder.replace(' const string Base=', ' [Serializable]public class CameraInfo {public string id;public float[]position,target;public float ortho;}\n const string Base=');
builder=builder.replace('key=="ink"?1:0','key=="ink"||key=="hatch"?1:0');
builder=builder.replace('var placements=JsonUtility.FromJson<PlacementFile>(File.ReadAllText(Base+"scene_placements.json")).placements;', 'var artLayout=JsonUtility.FromJson<PlacementFile>(File.ReadAllText(Base+"scene_placements.json"));var placements=artLayout.placements;');
builder=builder.replace('var legacy=GameObject.Find("YANJING_DAY01").transform;', 'var legacy=GameObject.Find("YANJING_DAY01").transform;foreach(var renderer in legacy.GetComponentsInChildren<Renderer>(true))renderer.sharedMaterials=renderer.sharedMaterials.Select(Surface).ToArray();');
builder=builder.replace('logic.cameras[2].transform.position=new Vector3(23,15,18);logic.cameras[2].transform.LookAt(new Vector3(0,1.6f,44));',
 'for(int i=0;i<logic.cameras.Length;i++){var c=artLayout.cameras[i];logic.cameras[i].transform.position=new Vector3(c.position[0],c.position[1],c.position[2]);logic.cameras[i].transform.LookAt(new Vector3(c.target[0],c.target[1],c.target[2]));logic.cameras[i].orthographicSize=c.ortho/3.2f;logic.cameras[i].backgroundColor=new Color(166/255f,195/255f,207/255f);}');
builder=builder.replace('driver.artRenderers=artRoot.GetComponentsInChildren<Renderer>(true);',
 'driver.artRenderers=artRoot.GetComponentsInChildren<Renderer>(true);driver.cameraCutaways=placements.Select(p=>new ArtCameraCutaway{visual=visuals[p.id],visibleMask=p.visible_camera_mask}).ToArray();');
builder=builder.replace('visuals.Count!=41','visuals.Count!='+layout.placements.length).replace('Expected 41 visuals','Expected '+layout.placements.length+' visuals');
builder=builder.replace('foreach(string id in placements.Select(p=>p.asset).Distinct())prefabs[id]=CreatePrefab(id);','foreach(string id in placements.Select(p=>p.asset).Distinct())prefabs[id]=CreatePrefab(id);Find(legacy,"GATE03_Door").GetComponent<Renderer>().sharedMaterial=materials["wood"];');
write('unity/Assets/Editor/BuildArtV3.cs',builder);

let html=read('preview.html').replace('art_day02/source/assets_data.js','art_v3/source/assets_data.js').replaceAll('DAY 02 / ART INTEGRATION','V3 / ARCHITECTURE REMODEL').replaceAll('第二天美术接入预览','V3 城门重建预览');
write('preview.html',html);
let viewer=read('art_day02/viewer.html').replaceAll('Day 02','Art V3').replaceAll('DAY 02','ART V3');
write('art_v3/viewer.html',viewer);
write('art_v3/source/viewer.js',read('art_day02/source/viewer.js').replace("load('CHR_STONE_LION')","load('ENV_GATE_5M')").replaceAll('红墙模块','灰砖垛墙模块').replaceAll('双开门与门洞','高城台与拱券城门').replaceAll('钟楼组合','重檐钟楼').replaceAll('gl.clearColor(.514,.812,.82,1)','gl.clearColor(.651,.765,.812,1)'));
console.log('V3_PREPARED',manifest.assets.length,'models;',layout.placements.length,'scene instances');
