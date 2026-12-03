// Produce expected navigation from the actual browser functions, without editing browser source.
const fs=require('fs'),path=require('path');
let harness=fs.readFileSync(path.join(__dirname,'check_preview.cjs'),'utf8').split('function step(')[0];
const load="fs.readFileSync(__dirname+'/preview.js','utf8')";
const probe="window.__day01={navProbe(x,z,s){bridge01=s.bridge;wind=s.wind;bell=s.bell;route=s.route;completed=s.completed;return validGround(x,z)&&!blocked(x,z);},";
harness=harness.replace(load,load+'.replace("window.__day01={",'+JSON.stringify(probe)+')');
const game=new Function('require','__dirname',harness+'\nreturn game;')(require,__dirname);
const states=[{bridge:false,wind:false,bell:false,route:'',completed:false},{bridge:true,wind:false,bell:false,route:'',completed:false},
 {bridge:true,wind:true,bell:true,route:'',completed:false},...['wind','ring','stop'].map(route=>({bridge:true,wind:true,bell:true,route,completed:false})),{bridge:true,wind:true,bell:true,route:'ring',completed:true}];
const points=[];for(const x of[-13,-10,-8,-6,-3.15,0,3.15,6,8,10,13])for(const z of[-2,0,3.8,4.08,4.12,5.5,6.88,7.12,12,16,22,30,31.5,34,36.5,41.6,43,44.4,46,50,53,57])points.push([x,z]);
const cases=[];for(const s of states)for(const[x,z]of points){const expected=game.navProbe(x,z,s),epsilon=.0001;const boundary=[[x+epsilon,z],[x-epsilon,z],[x,z+epsilon],[x,z-epsilon]].some(([a,b])=>game.navProbe(a,b,s)!==expected);cases.push({...s,x,z,expected,boundary});}
const target=path.join(__dirname,'../unity/Assets/Resources/WindowsParity');fs.mkdirSync(target,{recursive:true});fs.writeFileSync(path.join(target,'navigation.json'),JSON.stringify({cases},null,2));
console.log('Browser navigation cases generated:',cases.length);
