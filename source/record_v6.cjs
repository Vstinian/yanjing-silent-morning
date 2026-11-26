const fs=require('fs'),path=require('path'),assert=require('assert/strict');const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p)),write=(p,s)=>fs.writeFileSync(path.join(root,p),s);
const build=read('validation/v6-unity-build.log'),runtime=read('validation/v6-player.log');
assert(build.includes('V6_BUILD_SUCCESS')&&build.includes('V6_SCENE_READY 47')&&!/Shader error|error CS\d/.test(build));
assert(runtime.includes('V6_VISUAL_ACCEPTANCE_PASSED')&&runtime.includes('DAY02_RUNTIME_ACCEPTANCE_PASSED'));
assert(fs.statSync(path.join(root,'validation/v6-player.log')).mtimeMs>=fs.statSync(path.join(root,'validation/v6-unity-build.log')).mtimeMs,'Runtime check must follow final build');
const browser=json('validation/v6-browser/report.json'),plates=json('art_v6/docs/backdrop_validation.json'),brush=json('docs/brush_browser_validation.json'),model=json('art_v6/docs/model_validation.json'),input=json('docs/verification.json');
assert.equal(browser.passed,10);assert.equal(plates.passed,6);assert.equal(brush.passed,9);assert.equal(model.passed,9);assert.equal(input.passed,25);
for(const name of['CAM01_ENTRY','CAM02_COURT','CAM03_BELL','CAM00_OVERVIEW'])fs.copyFileSync(path.join(root,'validation/v6-unity',name+'.png'),path.join(root,'art_v6/renders/UNITY_'+name+'.png'));
for(const [from,to]of[['validation/v6-browser/report.json','browser_validation.json'],['docs/brush_browser_validation.json','brush_validation.json'],['docs/verification.json','input_validation.json']])fs.copyFileSync(path.join(root,from),path.join(root,'art_v6/docs',to));
const report={version:'v6-flat-mountain-city',date:'2026-11-27',browser:browser.passed,backgroundGPUChecks:plates.passed,brushChecks:brush.passed,modelChecks:model.passed,inputChecks:input.passed,unityBuild:'passed',nativeRuntime:'passed',nativeVisual:'47 placements; no added colliders; all camera masks; floor and foundation height preserved',models:'13 runtime model types, animated pivots retained',changes:['Approved six-image palette and graphic flat surfaces','Real cast shadows; bronze and wood retain hue','510 rock faces simplified without moving playable top','Three pure background plates preserve blue-grey gate and arch bridge'],gameUrl:'http://127.0.0.1:4176/preview.html?v=flat-city',gitUpload:false};
write('art_v6/docs/integration.json',JSON.stringify(report,null,2));write('docs/v6_integration.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));

