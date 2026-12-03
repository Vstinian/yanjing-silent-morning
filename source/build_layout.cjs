const fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'..');
const colors={sand:'#F0CCB9',wall:'#DF8B79',stone:'#E6D6C5',roof:'#658891',ink:'#293747',sky:'#83CFD1',shadow:'#B77B89',accent:'#D95756',paper:'#FFF4DB',wind:'#88B5AC',ring:'#E4BD6B',stop:'#8495B8',floor:'#ECC3AD'};
const objects=[];function obj(id,type,pos,size,mat,extra={}){objects.push({id,type,pos,size,mat,...extra})}
function cube(id,x,y,z,w,h,d,mat='wall',extra={}){obj(id,'cube',[x,y,z],[w,h,d],mat,extra)}
function cyl(id,x,y,z,r,h,mat='stone',extra={}){obj(id,'cylinder',[x,y,z],[r,h,r],mat,extra)}
function sign(id,x,z,symbol){cube(id+'_Post',x,1.0,z,.16,2,.16,'ink');cube(id+'_Board',x,2.1,z,1.25,1.0,.12,'paper',{symbol,collider:false});}
function gate(id,x,z,w=4){cube(id+'_L',x-w/2-.45,1.6,z,.9,3.2,1,'wall');cube(id+'_R',x+w/2+.45,1.6,z,.9,3.2,1,'wall');cube(id+'_Lintel',x,3.3,z,w+1.8,.6,1,'wall');obj(id+'_Roof','roof',[x,3.65,z],[w+2.6,.85,2.4],'roof');}
function lion(id,x,z,s=.8){obj(id+'_Body','cube',[x,.60*s,z],[.85*s,.85*s,1.2*s],'stone',{group:id,collider:false});obj(id+'_Head','sphere',[x,1.22*s,z+.48*s],[.70*s,.70*s,.70*s],'stone',{group:id,collider:false});obj(id+'_Mane','sphere',[x,1.12*s,z+.28*s],[.90*s,.88*s,.68*s],'roof',{group:id,collider:false});for(const dx of[-.28,.28])for(const dz of[-.38,.38])cube(id+`_Leg_${dx}_${dz}`,x+dx*s,.2*s,z+dz*s,.27*s,.4*s,.34*s,'stone',{group:id,collider:false});obj(id+'_Nose','sphere',[x,1.12*s,z+.84*s],[.26*s,.18*s,.18*s],'ink',{group:id,collider:false});}
// 1 metre units; Unity Y up, +Z forward. Floor top is Y=0.
cube('SC01_SpawnFloor',0,-.3,1,7,.6,6,'floor');cube('SC01_ArrivalFloor',0,-.3,10.5,7,.6,7,'floor');
cube('P01_BRIDGE',0,-.12,5.5,2.0,.24,3,'paper',{bridge:true,collider:true});
for(const side of[-1,1]){cube('SC01_ParapetA_'+side,side*3.4,.6,1,.25,1.2,6,'wall');cube('SC01_ParapetB_'+side,side*3.4,.6,10.5,.25,1.2,7,'wall');}
gate('SC01_EntryFrame',0,-1,4.8);gate('SC01_ExitFrame',0,12.4,4.8);
for(const z of[3.85,7.15])cyl('P01_Node_'+z,0,.035,z,.24,.07,'accent',{node:true,collider:false});
cube('SC02_CourtyardFloor',0,-.35,23,20,.7,18,'floor');
for(const x of[-10,10])cube('SC02_Wall_'+x,x,1.75,23,.5,3.5,18,'wall');
cube('SC02_BackWallL',-6.35,1.7,31.5,7.3,3.4,.5,'wall');cube('SC02_BackWallR',6.35,1.7,31.5,7.3,3.4,.5,'wall');gate('SC02_ExitGate',0,31.5,5);
cube('GATE02_Door',0,1.45,31.5,4.9,2.9,.18,'roof',{door:true});
// Wind wheel and cloth banner.
cyl('WIND01_Base',-6,.25,22,1.1,.5,'stone');cyl('WIND01_Pole',-6,1.6,22,.12,2.8,'ink');
obj('WIND01_Hub','sphere',[-6,2.8,22],[.4,.4,.35],'accent',{collider:false});
for(let i=0;i<4;i++){let a=i*Math.PI/2;cube('WIND01_Blade_'+i,-6+Math.cos(a)*.65,2.8+Math.sin(a)*.65,22,.9,.25,.10,'paper',{rotation:[0,0,i*90],collider:false,group:'WIND01'});}
cyl('FLAG01_Pole',-8,2.0,25,.08,4,'ink');cube('FLAG01_Cloth',-7.25,3.35,25,1.5,.65,.06,'paper',{collider:false});sign('SYM_WIND_SC02',-4.9,20.6,'wind');
// Bell and frame.
gate('BELL01_Frame',6,23,2.2);cyl('BELL01_Body',6,2.1,23,.7,1.4,'ring',{bell:true});cyl('BELL01_Lip',6,1.45,23,.83,.14,'ring');sign('SYM_RING_SC02',4.9,20.6,'ring');
// Stop demonstration placed next to mandatory exit.
cube('STOP01_Track',-3.3,.025,28.3,4.8,.05,1.0,'stone',{collider:false});cube('STOP01_Plinth',-1.1,.20,28.3,1,.4,1.3,'stop');lion('CUB01',-5.2,28.3,.55);sign('SYM_STOP_SC02',-1.1,29.2,'stop');
// Final court, branching piers and three equal gaps.
cube('SC03_CourtFloor',0,-.35,36.5,26,.7,10,'floor');
for(const x of[-13,13])cube('SC03_SideWall_'+x,x,1.2,36.5,.45,2.4,10,'wall');
lion('LION03',0,36.5,1.05);
for(const [index,x,symbol]of[[0,-8,'wind'],[1,0,'ring'],[2,8,'stop']]){
 cube('SC03_StartPier_'+symbol,x,-.25,40.8,3.4,.5,1.6,'stone');cube('SC03_EndPier_'+symbol,x,-.30,46,4.6,.6,3.8,'floor');
 cube('P03_BRIDGE_'+symbol,x,-.12,43.0,2,.24,2.8,'paper',{bridge:true,route:symbol});
 for(const z of[41.6,44.4])cyl('P03_Node_'+symbol+'_'+z,x,.035,z,.24,.07,'accent',{node:true,route:symbol,collider:false});
 sign('SYM_'+symbol+'_SC03',x+1.55,40.4,symbol);
}
// End destinations: same path language, different action.
cyl('WIND03_Base',-8,.5,46.4,1.25,1,'wind');cyl('WIND03_Pole',-8,2,46.4,.12,3,'ink');cube('WIND03_Banner',-7.3,3,46.4,1.4,.7,.05,'paper',{collider:false});
cube('STOP03_Platform',8,.15,46.5,2.4,.3,2.4,'stop');
cube('SC03_TowerFloor',0,-.35,53.5,9,.7,11.2,'floor');
for(const x of[-3.2,3.2])for(const z of[50,56])cyl('TOWER_Column_'+x+'_'+z,x,2.5,z,.24,5,'wall');
cube('TOWER_BeamFront',0,4.6,50,7.2,.5,.55,'wall');cube('TOWER_BeamBack',0,4.6,56,7.2,.5,.55,'wall');
obj('TOWER_Roof','roof',[0,5,53],[9,1.8,8.5],'roof');
cyl('TOWER_Bell',0,3.0,52.7,1.1,2.1,'ring',{bell:true});cyl('TOWER_BellLip',0,1.95,52.7,1.25,.18,'ring');
cube('GATE03_Door',0,1.4,49.3,5.6,2.8,.18,'roof',{door:true});
cube('RELIEF03_Board',3.1,1.4,48.8,1.2,1.6,.18,'paper',{symbol:'ring',collider:false});
// Handful of scale details, deliberately sparse.
for(const [i,x,z]of[[0,-8.8,17],[1,8.7,27],[2,-11.5,38]]){cube('LANTERN_'+i,x,.4,z,.42,.8,.42,'paper');cube('LANTERN_Cap_'+i,x,.84,z,.6,.12,.6,'roof');}
const cameras=[
{id:'CAM01_ENTRY',position:[9,8,-18],target:[0,4,17],ortho:25},
{id:'CAM02_COURT',position:[19,18,6],target:[0,.9,23.2],ortho:24},
{id:'CAM03_BELL',position:[23,23,18],target:[0,1.6,44],ortho:32},
{id:'CAM00_OVERVIEW',position:[44,60,-17],target:[0,0,28],ortho:72}
];
const data={title:'神笔绘燕京 / 美术第一天',version:'day01-v1',units:'metres',coordinates:'Y up, +Z forward',floorY:0,player:{position:[0,1,0],height:1.7,radius:.3,speed:3.5},bridgeWidth:2,mainPassage:5,cameras,colors,objects,
 routes:[{id:'wind',x:-8,path:[[0,0,36.5],[-8,0,40.5],[-8,0,46.4]],result:'return'},{id:'ring',x:0,path:[[0,0,36.5],[0,0,40.5],[0,0,52]],result:'complete'},{id:'stop',x:8,path:[[0,0,36.5],[8,0,40.5],[8,0,46.5]],result:'recall'}]};
fs.writeFileSync(path.join(root,'source/layout.json'),JSON.stringify(data,null,2));
fs.writeFileSync(path.join(root,'unity/Assets/ArtDay01/layout.json'),JSON.stringify(data,null,2));
// Original vector symbols, shared across signs and hand-off.
const paths={wind:'M 73,31 C 51,7 13,25 21,55 C 29,85 82,81 82,49 C 82,25 47,24 45,45 C 44,58 59,63 64,51',ring:'M 50,78 L 50,43 M 50,43 L 25,21 M 50,43 L 75,21 M 14,45 L 26,51 M 86,45 L 74,51 M 22,76 L 31,68 M 78,76 L 69,68',stop:'M 20,18 L 80,18 L 80,82 L 20,82 Z M 32,50 L 68,50'};
for(const[id,d]of Object.entries(paths))fs.writeFileSync(path.join(root,'symbols',`SYM_${id}.svg`),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="${d}" fill="none" stroke="#293747" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
fs.writeFileSync(path.join(root,'source/symbol_paths.json'),JSON.stringify(paths));
console.log(`${objects.length} objects, ${cameras.length} cameras, 3 original symbols`);
if(fs.existsSync(path.join(root,'art_v6/scene_placements.json')))require('./build_gate_collision.cjs');
