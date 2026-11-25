// Write delivery records only after actual native and browser acceptance.
const fs=require('fs'),path=require('path'),assert=require('assert/strict');const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');const json=p=>JSON.parse(read(p));
const write=(p,text)=>{fs.mkdirSync(path.dirname(path.join(root,p)),{recursive:true});fs.writeFileSync(path.join(root,p),text);};
const build=read('validation/v4-unity-build.log'),runtime=read('validation/v4-runtime.log');
assert(build.includes('V4_BUILD_SUCCESS')&&build.includes('V4_SCENE_READY 47'));
assert(runtime.includes('V4_VISUAL_ACCEPTANCE_PASSED')&&runtime.includes('DAY02_RUNTIME_ACCEPTANCE_PASSED'));
assert(fs.statSync(path.join(root,'validation/v4-runtime.log')).mtimeMs>=fs.statSync(path.join(root,'validation/v4-unity-build.log')).mtimeMs);
const browser=json('validation/v4-browser/report.json'),native=json('art_v4/docs/native_validation.json'),models=json('art_v4/docs/model_validation.json'),render=json('docs/v4_art_validation.json'),brush=json('docs/brush_browser_validation.json');
assert.equal(browser.passed,7);assert.equal(native.passed,6);assert.equal(models.assets,17);assert.equal(brush.passed,9);
for(const name of['CAM01_ENTRY','CAM02_COURT','CAM03_BELL','CAM00_OVERVIEW'])fs.copyFileSync(path.join(root,'validation/v4-unity',name+'.png'),path.join(root,'art_v4/renders','UNITY_'+name+'.png'));
fs.copyFileSync(path.join(root,'validation/v4-browser/report.json'),path.join(root,'art_v4/docs/browser_validation.json'));
fs.copyFileSync(path.join(root,'docs/brush_browser_validation.json'),path.join(root,'art_v4/docs/brush_validation.json'));
const report={date:'2026-11-26',version:'v4-mountain-city',branch:'codex/art-v4-mountain-city',assets:17,usedPrefabs:13,visualInstances:47,foundationDepthMetres:52,groundElevationUnchanged:true,actualDeepBridgeGaps:4,sharedOrthographicProjection:true,backgroundIsRealGeometry:true,baselineArtDrawCalls:render.baselineDrawCalls,modelChecks:models.assets,nativeGeometryChecks:native.passed,browserChecks:browser.passed,brushChecks:brush.passed,unityBuild:'passed',unityRuntime:'passed',frameRateMeasured:false};
write('docs/v4_integration.json',JSON.stringify(report,null,2));write('art_v4/docs/integration.json',JSON.stringify(report,null,2));
const handoff=`神笔绘燕京：无声之晨 — V4 山体与远景美术交接
完成日期：2026-11-26

以 references/approved_mountain_city.png 为本次确认的画风目标。
新增真实三维山体、浅米白远景城门、陶色拱券、连拱桥与层叠山崖。前景沿用灰砖、重檐与朱红梁柱；远景复用相同建筑构件，以更浅的色面和细线拉开距离。
概念图是美术参考；实际游戏画面请看 renders/GAME_CAM01.png、GAME_CAM02.png、GAME_CAM03.png。UNITY_ 开头为原生场景镜头渲染。

资产：17组 GLB/FBX，13种模型用于当前关卡，共47个美术实例。
models/ENV_MOUNTAIN_FOUNDATION：新增山体基础，原地面顶面保持0米，岩壁从地面下方向下延伸52米。
models/ENV_DISTANT_CITY：浅色远景城墙、拱券、桥梁和山崖的真实网格。与前景共同使用原有正交镜头，透视由同一投影矩阵计算。
其余15组模型沿用已经确认的前景造型与可动部件。

可编辑文件：
source/Yanjing_Mountain_City_Editable.blend：山体和远景的分部件源文件。
source/Yanjing_V4_Game_Assembly.blend：完整静态美术装配，包含4个正交镜头。
asset_manifest.json：材质、尺寸、轴向和动画部件。
scene_placements.json：所有实例、镜头和遮挡剖切掩码。
viewer.html：可旋转检视实际GLB模型。

程序接入：
Unity 6000.0.53f1 工程位于仓库 unity/，当前场景 Assets/Scenes/ArtV4_Yanjing.unity。
编辑器菜单 Yanjing / Build V4 remodeled scene，命令行构建方法 BuildArtV4.GenerateAndBuild。
Windows运行包生成至 playable/Yanjing_ArtV4.exe；加 -batchmode -artAcceptance 可运行原生回归。
Unity模型 Assets/ArtV4/Models；材质与Prefab在 Generated；排线材质在 Shaders/ArtV4Surface.shader。
网页：仓库根目录 node server.cjs 4176，访问 http://127.0.0.1:4176/preview.html。
画笔：点击落笔模式或按P，仅用左键拖画，P/Esc收笔，WASD移动。

坐标与游戏边界：
米制。Blender Z向上，导出为Y向上。新增两组场景模型轴心在公共世界原点。
新增美术没有碰撞体，原有关卡对象继续控制地面、门、桥、路径和完成状态。
四处桥缺口经网格射线检查保持深空隙，机关位置与地面高度不变。
相机遮挡掩码隐藏前景挡视线的墙体；控制器与实际碰撞继续工作。
原左键画笔修复保留，不需要右键组合。

重建顺序：
1. Blender运行 source/build_mountain_city.py。
2. 仓库运行 node source/prepare_v4.cjs。
3. Blender运行 source/verify_mountain_city.py 和 source/build_assembly_v4.py。
4. Unity运行 BuildArtV4.GenerateAndBuild，再对生成运行包执行 -artAcceptance。
5. 网页检查 source/check_models_v4.cjs、check_art_v4.cjs、check_preview.cjs。
实际浏览器检查脚本使用隔离的本地调试浏览器端口9236：check_browser_v4.cjs 与 check_brush_browser.cjs。

验收记录见 docs/：17组模型、6项原生几何、8项渲染、25项输入/状态、7项实际浏览器、9项画笔检查通过，Unity构建及运行回归通过。
静态模型查看器显示网格本体；最终分层配色和排线效果以游戏材质为准。尚未进行陌生玩家体验时长或跨设备帧率测量。
`;
write('art_v4/README.txt',handoff);write('docs/V4美术交接.txt',handoff);
write('README.md',`# 神笔绘燕京：无声之晨

当前版本：**V4 山体与远景山城**，按确认的概念图更新游戏内三维美术。

- 启动网页：\`node server.cjs 4176\`，打开 http://127.0.0.1:4176/preview.html。
- 模型查看：http://127.0.0.1:4176/art_v4/viewer.html。
- Unity：\`unity/Assets/Scenes/ArtV4_Yanjing.unity\`，版本6000.0.53f1。
- 可编辑Blender、GLB/FBX、参考图、实际截图与验证：\`art_v4/\`。
- 交接：\`docs/V4美术交接.txt\`。构建：\`BuildArtV4.GenerateAndBuild\`。

地面顶面与机关保持原坐标；下方新增52米山体，远景与前景采用同一正交镜头。画笔按P进入、仅用左键拖画，P/Esc收笔，再用WASD移动。

网页版及Unity构建、实际运行回归均通过。当前角色仍为占位模型，未重新校准陌生玩家体验时长或跨设备帧率。
`);
function gallery(prefix){return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>燕京 · V4 山城美术</title><style>*{box-sizing:border-box}body{margin:0;background:#f4eddd;color:#293e4a;font-family:'Microsoft YaHei',sans-serif}main{max-width:1440px;margin:auto;padding:45px 30px}small{letter-spacing:3px;color:#718b8c}h1{font-size:38px;font-weight:500}p{line-height:1.9;color:#637985}nav{display:flex;flex-wrap:wrap;gap:12px;margin:28px 0}a{color:inherit;text-decoration:none;padding:12px 16px;border:1px solid #9aafad}nav a:first-child{background:#293e4a;color:#f6ebd6}img{width:100%;display:block}figure{margin:24px 0}figcaption{padding:12px 0;color:#637985;font-size:13px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:24px}@media(max-width:750px){.grid{grid-template-columns:1fr}h1{font-size:28px}}</style><main><small>YANJING / MOUNTAIN CITY 04</small><h1>山城与深谷 · 无声之晨</h1><p>地面向下延伸成厚重山体。浅米白城墙、陶色拱券和层叠山崖，在同一镜头里延伸到远方。</p><nav><a href="${prefix}preview.html?v=mountain-city">进入游戏 →</a><a href="${prefix}art_v4/viewer.html">查看三维模型 →</a><a href="${prefix}art_v4/Art_V4_Mountain_City.zip">下载美术素材包 →</a></nav><figure><img src="${prefix}art_v4/renders/GAME_CAM01.png"><figcaption>断桥入口 · 网页游戏实际运行截图</figcaption></figure><div class="grid"><figure><img src="${prefix}art_v4/renders/GAME_CAM02.png"><figcaption>听风院 · 网页游戏实际运行截图</figcaption></figure><figure><img src="${prefix}art_v4/renders/GAME_CAM03.png"><figcaption>钟庭 · 网页游戏实际运行截图</figcaption></figure></div><nav><a href="${prefix}art_v4/source/Yanjing_Mountain_City_Editable.blend">Blender 山体与远景源文件</a><a href="${prefix}art_v4/source/Yanjing_V4_Game_Assembly.blend">Blender 完整装配</a><a href="${prefix}art_v4/README.txt">美术与程序交接</a><a href="${prefix}art_v4/references/approved_mountain_city.png">已确认的概念参考图</a></nav></main></html>`;}
write('index.html',gallery(''));write('art_v4/index.html',gallery('../'));
console.log('V4_DELIVERY_RECORDED',JSON.stringify(report));
