// Copy only this completed local change set; never access or modify remote Git state.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),cp=require('child_process');
const source=path.resolve(__dirname,'..'),destination='C:\\Users\\Administrator\\Desktop\\homework\\GAMES\\yanjing\\yanjing-silent-morning';
const git=(cwd,args)=>cp.execFileSync('git',args,{cwd,encoding:'utf8',windowsHide:true});
if(git(destination,['status','--porcelain']).trim())throw Error('Desktop repository has local changes; refusing to overwrite them');
const sourceHead=git(source,['rev-parse','HEAD']).trim(),targetHead=git(destination,['rev-parse','HEAD']).trim();if(sourceHead!==targetHead)throw Error('Repositories changed independently; refusing a blind sync');
const names=git(source,['ls-files','--modified','--others','--exclude-standard','-z']).split('\0').filter(Boolean);
names.push('art_v6/Art_V6_Flat_City.zip');
function walk(relative){const p=path.join(source,relative);if(!fs.existsSync(p))return;for(const entry of fs.readdirSync(p,{withFileTypes:true})){const name=path.join(relative,entry.name);entry.isDirectory()?walk(name):names.push(name);}}
for(const n of ['playable/Yanjing_ArtV6_Data','playable/MonoBleedingEdge','playable/D3D12'])walk(n);
for(const n of ['playable/Yanjing_ArtV6.exe','playable/UnityPlayer.dll','playable/UnityCrashHandler64.exe'])if(fs.existsSync(path.join(source,n)))names.push(n);
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const copied=[];for(const relative of new Set(names)){const src=path.resolve(source,relative),dst=path.resolve(destination,relative);
if(!src.startsWith(source+path.sep)||!dst.startsWith(destination+path.sep)||relative.split(/[\\/]/).includes('.git'))throw Error('Unsafe sync target '+relative);
if(!fs.existsSync(src))throw Error('Missing source '+relative);fs.mkdirSync(path.dirname(dst),{recursive:true});fs.copyFileSync(src,dst);const digest=hash(src);if(hash(dst)!==digest)throw Error('Checksum mismatch '+relative);copied.push({file:relative,sha256:digest,bytes:fs.statSync(src).size});}
const report={date:'2026-11-27',source,destination,baseCommit:sourceHead,files:copied.length,totalBytes:copied.reduce((n,x)=>n+x.bytes,0),remoteUpload:false};
fs.writeFileSync(path.join(source,'art_v6/docs/desktop_sync.json'),JSON.stringify(report,null,2));fs.copyFileSync(path.join(source,'art_v6/docs/desktop_sync.json'),path.join(destination,'art_v6/docs/desktop_sync.json'));console.log(JSON.stringify(report,null,2));
