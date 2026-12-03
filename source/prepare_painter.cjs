// Idempotent wiring; called again after prepare_v6 so character work is not overwritten.
const fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),write=(p,s)=>fs.writeFileSync(path.join(root,p),s);
const target=path.join(root,'unity/Assets/Characters/Painter/Models');fs.mkdirSync(target,{recursive:true});
fs.copyFileSync(path.join(root,'characters/painter/models/CHR_PAINTER.fbx'),path.join(target,'CHR_PAINTER.fbx'));
const definition=JSON.parse(read('characters/painter/docs/model.json'));fs.writeFileSync(path.join(target,'definition.json'),JSON.stringify({height:definition.height,joints:Object.entries(definition.hierarchy).map(([name,value])=>({name,parent:value.parent||'',position:[value.positionBlender[0],value.positionBlender[2],value.positionBlender[1]]}))},null,2));
let html=read('preview.html');if(!html.includes('characters/painter/assets.js'))html=html.replace('<script src="source/art_models.js">','<script src="characters/painter/assets.js"></script><script src="characters/painter/runtime.js"></script><script src="source/art_models.js">');write('preview.html',html);
const file='unity/Assets/Editor/BuildArtV6.cs';let builder=read(file);
builder=builder.replace(/ static void ConfigurePlayer\(Day01Controller logic\)\{[\s\S]*?(?=\r?\n})/,' static void ConfigurePlayer(Day01Controller logic){PainterInstaller.Configure(logic);}\n');
write(file,builder);console.log('PAINTER_WIRED: real GLB in WebGL; FBX/Prefab in Unity');
