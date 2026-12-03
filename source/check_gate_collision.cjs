const fs=require('fs'),assert=require('assert/strict');
let harness=fs.readFileSync(__dirname+'/check_preview.cjs','utf8').split('function step(')[0];
const probe='window.__day01={navProbe(x,z,s){bridge01=true;wind=s;bell=s;return validGround(x,z)&&!blocked(x,z);},';
const load="fs.readFileSync(__dirname+'/preview.js','utf8')";
harness=harness.replace(load,load+'.replace("window.__day01={",'+JSON.stringify(probe)+')');
const game=new Function('require','__dirname',harness+'\nreturn game;')(require,__dirname),boxes=JSON.parse(fs.readFileSync(__dirname+'/layout.json')).architectureColliders;
assert.equal(boxes.length,14);let count=0;
for(const open of [false,true])for(const b of boxes){
 if(b.condition==='courtOpen'&&!open||b.condition==='courtClosed'&&open)continue;
 for(const fx of [-.49,0,.49])for(const fz of [-.49,0,.49]){assert(!game.navProbe(b.pos[0]+fx*b.size[0],b.pos[2]+fz*b.size[2],open),b.id+' interior must be blocked');count++;}
}
for(const z of [-1,12.4,31.5])for(const x of [-1.8,0,1.8])assert(game.navProbe(x,z,true),'Open gate passage should stay clear');
assert(!game.navProbe(0,32.16,false),'Actual closed door must block');
for(const z of [30,31,31.5,32,33,34])assert(game.navProbe(0,z,true),'Open court gate centre remains reachable');
for(const z of [-1,12.4,31.5])for(const x of [-3,3])assert(!game.navProbe(x,z,true),'Masonry cannot be entered');
console.log('GATE_COLLISION_PASSED',count,'solid samples, all hollow arches, closed/open leaves and connected route');
