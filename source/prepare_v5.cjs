const fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),write=(p,text)=>{fs.mkdirSync(path.dirname(path.join(root,p)),{recursive:true});fs.writeFileSync(path.join(root,p),text);};
const dimensions=p=>{const b=fs.readFileSync(path.join(root,p));return[b.readUInt32BE(16),b.readUInt32BE(20)];};
const shared=['IVORY_GATE_A','IVORY_GATE_B','ARCH_BRIDGE','TERRACE_EAST'];
const frames=[1,2,3].map((n,i)=>({camera:i,id:['ENTRY_CANYON','WIND_COURTYARD','BELL_SUMMIT'][i],src:'art_v5/backgrounds/stage0'+n+'_city.png',dimensions:dimensions('art_v5/backgrounds/stage0'+n+'_city.png'),landmarks:shared}));
const definition={version:'v5-painted-city',frames,rockTexture:'art_v5/textures/cliff_ink.png',registration:'height-locked, center-cropped per orthographic camera; no stretching',blendSeconds:.18,referenceSize:[1856,850],sharedPlan:'guides/shared_landmarks.json'};
write('art_v5/asset_manifest.json',JSON.stringify(definition,null,2));write('source/art_backdrops.js','window.YANJING_BACKDROPS='+JSON.stringify(definition)+';');
const layout=JSON.parse(read('art_v4/scene_placements.json'));layout.version=definition.version;layout.backdropManifest='art_v5/asset_manifest.json';
layout.placements.find(p=>p.id==='ENV_DISTANT_CITY').visible_camera_mask=0;
write('art_v5/scene_placements.json',JSON.stringify(layout,null,2));write('source/art_layout.js','window.YANJING_ART_LAYOUT='+JSON.stringify(layout)+';');
let html=read('preview.html').replace('V4 / MOUNTAIN CITY','V5 / INK MOUNTAIN CITY').replace('V4 山城与远景','V5 手绘山城');
if(!html.includes('source/art_backdrops.js'))html=html.replace('<script src="source/art_models.js">','<script src="source/art_backdrops.js"></script><script src="source/backdrop_renderer.js"></script><script src="source/art_models.js">');
write('preview.html',html);
for(const f of frames){const dest=path.join(root,'unity/Assets/ArtV5/Backgrounds',path.basename(f.src));fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,f.src),dest);}
const rockDest=path.join(root,'unity/Assets/ArtV5/Textures/cliff_ink.png');fs.mkdirSync(path.dirname(rockDest),{recursive:true});fs.copyFileSync(path.join(root,definition.rockTexture),rockDest);
write('unity/Assets/ArtV5/scene_placements.json',JSON.stringify(layout,null,2));
let builder=read('unity/Assets/Editor/BuildArtV4.cs').replaceAll('BuildArtV4','BuildArtV5').replaceAll('ArtV4Surface','ArtV5Surface').replaceAll('ArtV4_','ArtV5_').replaceAll('ART_V4','ART_V5').replaceAll('ArtV4_Yanjing','ArtV5_Yanjing').replaceAll('Yanjing_ArtV4.exe','Yanjing_ArtV5.exe').replaceAll('V4_BUILD_SUCCESS','V5_BUILD_SUCCESS').replaceAll('V4_SCENE_READY','V5_SCENE_READY').replaceAll('Build V4 remodeled scene','Build V5 illustrated scene').replaceAll('validation/v4-unity','validation/v5-unity');
builder=builder.replace('const string Base="Assets/ArtV4/"','const string Base="Assets/ArtV5/"').replace('Base+"Models/"','"Assets/ArtV4/Models/"');
builder=builder.replace('AssetDatabase.CreateAsset(m,Base+', 'if(key.StartsWith("rock")||key=="strata"){m.SetTexture("_RockTex",AssetDatabase.LoadAssetAtPath<Texture2D>(Base+"Textures/cliff_ink.png"));m.SetFloat("_RockReady",1);}AssetDatabase.CreateAsset(m,Base+');
builder=builder.replace('logic.Initialize();driver.Initialize();driver.Apply(0,0);','ConfigureBackdrop(logic);logic.Initialize();driver.Initialize();driver.Apply(0,0);');
const configure=`
 static void ConfigureBackdrop(Day01Controller logic){
  var root=new GameObject("V5_PAINTED_CITY");var controller=root.AddComponent<PaintedBackdropController>();controller.cameras=logic.cameras;
  controller.plates=new[]{"stage01_city","stage02_city","stage03_city"}.Select(n=>AssetDatabase.LoadAssetAtPath<Texture2D>(Base+"Backgrounds/"+n+".png")).ToArray();
  if(controller.plates.Any(t=>!t))throw new Exception("Missing registered backdrop texture");
  var quad=GameObject.CreatePrimitive(PrimitiveType.Quad);quad.name="Registered_Background_Plane";quad.transform.SetParent(root.transform,false);UnityEngine.Object.DestroyImmediate(quad.GetComponent<Collider>());
  var shader=Shader.Find("Yanjing/PaintedBackground");if(!shader)throw new Exception("Missing background shader");
  var material=new Material(shader){name="V5_Painted_Background"};AssetDatabase.CreateAsset(material,Base+"Generated/Materials/V5_Painted_Background.mat");
  controller.backdrop=quad.GetComponent<Renderer>();controller.backdrop.sharedMaterial=material;controller.ApplyCamera(logic.cameras[0]);
 }
`;
builder=builder.replace(/\r?\n}\s*$/,configure+'\n}\n');write('unity/Assets/Editor/BuildArtV5.cs',builder);
let shader=read('unity/Assets/ArtV4/Shaders/ArtV4Surface.shader').replaceAll('ArtV4','ArtV5');
shader=shader.replace('_Rock("Rock hatching",Float)=0','_Rock("Rock hatching",Float)=0 _RockTex("Cliff ink",2D)="white"{} _RockReady("Cliff ink ready",Float)=0');
shader=shader.replace('float _Rock;','float _Rock; float _RockReady; sampler2D _RockTex;');
shader=shader.replace('float3 color=_Color.rgb*shade;','if(_Rock>.5)shade=lerp(.87,1,saturate(n*.6+.4));float3 color=_Color.rgb*shade;if(_Rock>.5&&_RockReady>.5){float3 blend=pow(abs(normal),4);blend/=max(.001,blend.x+blend.y+blend.z);float3 tex=tex2D(_RockTex,frac(i.world.zy*.13)).rgb*blend.x+tex2D(_RockTex,frac(i.world.xz*.13)).rgb*blend.y+tex2D(_RockTex,frac(i.world.xy*.13)).rgb*blend.z;color*=lerp(float3(1,1,1),clamp(tex/float3(.647,.678,.635),.55,1.3),.85);}');
write('unity/Assets/ArtV5/Shaders/ArtV5Surface.shader',shader);
console.log('V5_ASSETS_PREPARED',frames.map(f=>[f.id,...f.dimensions]),'rock',dimensions(definition.rockTexture));
