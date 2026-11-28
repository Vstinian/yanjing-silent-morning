const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p));
const build=read('validation/painter-unity-build.log'),run=read('validation/painter-player.log');
assert(build.includes('V6_BUILD_SUCCESS')&&build.includes('PAINTER_INSTALLED')&&!/error CS\d|Shader error/.test(build));
assert(run.includes('PAINTER_RUNTIME_ACCEPTANCE_PASSED')&&run.includes('V6_VISUAL_ACCEPTANCE_PASSED')&&run.includes('DAY02_RUNTIME_ACCEPTANCE_PASSED')&&!/ACCEPTANCE_FAILED|Not allowed|NullReferenceException|Exception:/.test(run));
assert(fs.statSync(path.join(root,'validation/painter-player.log')).mtimeMs>=fs.statSync(path.join(root,'validation/painter-unity-build.log')).mtimeMs);
const report={date:new Date().toISOString(),base:'3015767',character:'CHR_PAINTER',revision:2,buildPassed:true,runtimePassed:true,gaitChecks:json('characters/painter/docs/gait_validation.json').passed,
 inputChecks:json('docs/verification.json').passed,modelChecks:json('art_v6/docs/model_validation.json').passed,
 browserCharacterChecks:json('characters/painter/docs/browser_validation.json').passed,
 browserGameplayChecks:json('validation/v6-browser/report.json').passed,offlineChecks:json('docs/merged_offline_validation.json').passed,
 nativeChecks:['FBX loaded with sixteen hierarchical joints','Readable cloth geometry','Placeholder hidden','Existing collision unchanged','Walk and turn follow actual movement','Actual knee flexion','Stops return to idle','Brush tip moves up and forward','Face matches movement direction','V6 scenery and complete puzzle flow pass'],
 files:{source:'characters/painter/source/CHR_PAINTER.blend',glb:'characters/painter/models/CHR_PAINTER.glb',fbx:'characters/painter/models/CHR_PAINTER.fbx',scene:'unity/Assets/Scenes/ArtV6_Yanjing.unity'},
 animation:'Hierarchical 16-joint gait, two-link leg IK, foot roll, elbow flex and cloth deformation; no skinned skeleton',gitPush:false};
fs.writeFileSync(path.join(root,'characters/painter/docs/unity_validation.json'),JSON.stringify(report,null,2));
fs.copyFileSync(path.join(root,'validation/painter-player.log'),path.join(root,'characters/painter/docs/native_runtime.txt'));
console.log(JSON.stringify(report,null,2));
