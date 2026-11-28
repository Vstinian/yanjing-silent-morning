// Local handoff only: never commits, pushes, deletes, or overwrites another working version.
const fs=require('fs'),path=require('path'),cp=require('child_process'),crypto=require('crypto'),assert=require('assert/strict');
const source=path.resolve(__dirname,'..');
const destination='C:\\Users\\Administrator\\Desktop\\homework\\GAMES\\yanjing-silent-morning';
const expected='301576720ed46ed21c6721282ff7c7162f2194e5';
const git=(cwd,args)=>cp.execFileSync('git',args,{cwd,encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(git(destination,['rev-parse','HEAD']),expected,'Desktop version changed; inspect before copying');
assert.equal(git(destination,['status','--porcelain=v1','-uall']),'','Desktop has local edits; inspect first');
assert.equal(git(source,['rev-parse','HEAD']),expected,'Source base changed');
const evidence=JSON.parse(fs.readFileSync(path.join(source,'characters/painter/docs/unity_validation.json'),'utf8'));
assert(evidence.runtimePassed&&evidence.buildPassed,'Native validation must pass before shipping');
const changes=git(source,['diff','--name-only','HEAD']).split(/\r?\n/).filter(Boolean);
const additions=git(source,['ls-files','--others','--exclude-standard']).split(/\r?\n/).filter(Boolean);
const files=[...new Set([...changes,...additions])];
const backup=path.resolve(source,'../deliverables/painter-backup-'+Date.now());fs.mkdirSync(backup,{recursive:true});
const sum=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
let count=0;
function copy(relative,backUp=true){
 const src=path.resolve(source,relative),dest=path.resolve(destination,relative);
 assert(src.startsWith(source+path.sep)&&dest.startsWith(destination+path.sep),'Path outside project');
 assert(fs.statSync(src).isFile());
 if(fs.existsSync(dest)&&backUp){const save=path.join(backup,relative);fs.mkdirSync(path.dirname(save),{recursive:true});fs.copyFileSync(dest,save);}
 fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(src,dest);assert.equal(sum(src),sum(dest));count++;
}
for(const file of files)copy(file);
function runtime(relative){const dir=path.join(source,relative);if(!fs.existsSync(dir))return;if(fs.statSync(dir).isFile()){copy(relative);return;}for(const item of fs.readdirSync(dir))runtime(path.join(relative,item));}
for(const item of ['playable/Yanjing_ArtV6.exe','playable/Yanjing_ArtV6_Data','playable/UnityPlayer.dll','playable/UnityCrashHandler64.exe','playable/WinPixEventRuntime.dll','playable/MonoBleedingEdge','playable/D3D12','playable/Day3/神笔绘燕京.html'])runtime(item);
const report={date:new Date().toISOString(),source,destination,base:expected,branch:git(destination,['branch','--show-current']),copiedFiles:count,sourceFiles:files,backup,checksumsVerified:true,gitCommit:false,gitPush:false};
fs.writeFileSync(path.resolve(source,'../deliverables/painter-sync-report.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify({destination,copiedFiles:count,backup,checksumsVerified:true},null,2));
