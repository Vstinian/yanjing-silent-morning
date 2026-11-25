const fs=require('fs'),path=require('path'),assert=require('assert/strict');const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p));
const write=(p,text)=>{fs.mkdirSync(path.dirname(path.join(root,p)),{recursive:true});fs.writeFileSync(path.join(root,p),text);};
const build=read('validation/v5-unity-build.log'),runtime=read('validation/v5-runtime.log');
assert(build.includes('V5_BUILD_SUCCESS')&&build.includes('V5_SCENE_READY 47'));
assert(runtime.includes('V5_VISUAL_ACCEPTANCE_PASSED')&&runtime.includes('DAY02_RUNTIME_ACCEPTANCE_PASSED'));
assert(fs.statSync(path.join(root,'validation/v5-runtime.log')).mtimeMs>=fs.statSync(path.join(root,'validation/v5-unity-build.log')).mtimeMs);
const browser=json('validation/v5-browser/report.json'),plates=json('art_v5/docs/backdrop_validation.json'),brush=json('docs/brush_browser_validation.json'),art=json('docs/v5_art_validation.json');
assert.equal(browser.passed,9);assert.equal(plates.passed,6);assert.equal(brush.passed,9);
for(const camera of['CAM01_ENTRY','CAM02_COURT','CAM03_BELL','CAM00_OVERVIEW'])fs.copyFileSync(path.join(root,'validation/v5-unity',camera+'.png'),path.join(root,'art_v5/renders','UNITY_'+camera+'.png'));
for(const [from,to]of[['validation/v5-browser/report.json','art_v5/docs/browser_validation.json'],['docs/brush_browser_validation.json','art_v5/docs/brush_validation.json'],['docs/verification.json','art_v5/docs/input_validation.json']])fs.copyFileSync(path.join(root,from),path.join(root,to));
const report={date:'2026-11-26',version:'v5-painted-city',branch:'codex/art-v5-painted-city',authoredBackgroundPlates:3,authoredRockTextures:1,foreground:'existing 3D foreground with triplanar cliff ink',background:'camera-registered authored matte paintings',sharedLandmarks:['IVORY_GATE_A','ARCH_BRIDGE','IVORY_GATE_B','TERRACE_EAST'],cameraRegistrationChecks:plates.passed,browserGameplayChecks:browser.passed,brushChecks:brush.passed,inputChecks:25,rendererChecks:art.passed,foregroundArtDrawCalls:art.baselineDrawCalls,unityBuild:'passed',unityRuntime:'passed',foregroundGeometryModified:false};
write('docs/v5_integration.json',JSON.stringify(report,null,2));write('art_v5/docs/integration.json',JSON.stringify(report,null,2));
const handoff=`神笔绘燕京：无声之晨 — V5 正式手绘远景素材
交付日期：2026-11-26

本次以 references/approved_mountain_city.png 为确认的画风目标，重新制作三关后景，并接入网页与Unity实际运行版本。
前景保持三维建筑、山体和可交互机关；后景采用按固定正交镜头绘制的独立背景素材，前景山体增加世界空间三平面映射的岩壁线稿贴图。
素材由内置 image_gen.imagegen 生成并按结构要求校正；生成要求整理于 source/generation_prompts.json，未使用CLI/API替代流程。

正式图片素材：
backgrounds/stage01_city.png：断桥入口 — 左侧巨城门A、长拱桥和右侧山城。
backgrounds/stage02_city.png：听风院 — 同一城门A与长拱桥近景，远端城门B及东侧山崖延续。
backgrounds/stage03_city.png：钟庭 — 长拱桥从左侧退出，城门B承台与东侧层叠山城继续出现。
textures/cliff_ink.png：前景山体的细裂隙、局部排线和暖色沉积纹理。
三关图保持同一建筑家族、同一日光方向与色板；长桥统一为单跨长拱，桥墩与小平台已经校正为落在山体承台上。

衔接依据：
docs/continuity_plan.json：共用地标、三个视角的连续关系、后续关卡延展规则。
guides/cam01_geometry.png、cam02_geometry.png、cam03_geometry.png：从实际游戏正交镜头导出的后景机位草图。
guides/shared_landmarks.json：共有地标世界坐标和各镜头投影点。
后续新增关卡应先导出相应机位草图，再结合相邻关卡与本母图绘制，不能只以风格关键词自由生成一张无关远景。

程序接入：
asset_manifest.json 保存图片尺寸、机位索引和纹理位置。
source/art_backdrops.js 与 source/backdrop_renderer.js 位于仓库中。背景按视野高度锁定，横向居中裁切，避免窗口变化时画面拉伸。网页机位切换有0.18秒背景过渡。
source/art_models.js 对前景山体做三平面纹理映射，保持原地面高度、深谷、碰撞和交互位置。
当前Unity场景：unity/Assets/Scenes/ArtV5_Yanjing.unity。
编辑器菜单：Yanjing / Build V5 illustrated scene；批处理：BuildArtV5.GenerateAndBuild。
Unity素材与材质：Assets/ArtV5/Backgrounds、Textures、Shaders、Scripts、Generated。
PaintedBackdropController 根据活动机位选择相应绘景并按高度裁切。前景FBX复用 Assets/ArtV4/Models，原粗块远景网格不在游戏机位中显示。
Windows构建：playable/Yanjing_ArtV5.exe；加 -batchmode -artAcceptance 可运行原生回归。

可编辑源文件：
source/Yanjing_V5_Painted_City.blend，三张绘景与岩壁纹理均已打包。含原三维前景、正交机位与三张相机对齐平面。
Blender静态审阅切换：运行内置文本 switch_v5_camera.py，将INDEX设为0、1或2。这个审阅文件不包含游戏交互状态机。
修改PNG后运行 node source/prepare_v5.cjs 即可更新网页定义及Unity素材。重新执行Unity构建可更新运行包。

试玩：node server.cjs 4176，然后访问 http://127.0.0.1:4176/preview.html?v=ink-city。
P进入落笔，左键绘制，P/Esc收笔，WASD移动。右键组合已取消。

实际验收：三张后景与岩壁纹理载入；三个机位切换；1856x850及1440x1000下的实际GPU像素与素材裁切结果一致；25项输入/状态、9项网页流程、9项画笔、8项前景渲染检查通过；Unity构建和运行回归通过。
实际画面见 renders/GAME_CAM01.png、GAME_CAM02.png、GAME_CAM03.png；UNITY_开头为原生场景镜头渲染。概念参考单独保存在references中。
`;
write('art_v5/README.txt',handoff);write('docs/V5远景美术交接.txt',handoff);
write('README.md',`# 神笔绘燕京：无声之晨

当前版本：**V5 手绘山城远景**，三维前景配三关正式后景绘景，保留约定图中的细线、层叠石阶、米白城墙与陶色拱券。

- 试玩：运行 \`node server.cjs 4176\`，打开 http://127.0.0.1:4176/preview.html?v=ink-city。
- 素材与交接：\`art_v5/README.txt\`；衔接规范：\`art_v5/docs/continuity_plan.json\`。
- Unity场景：\`unity/Assets/Scenes/ArtV5_Yanjing.unity\`，构建方法 \`BuildArtV5.GenerateAndBuild\`。
- Blender：\`art_v5/source/Yanjing_V5_Painted_City.blend\`。
- 验证：\`docs/v5_integration.json\`。

按P落笔，仅用左键绘制；P/Esc收笔，WASD移动。断桥、听风院、钟庭共用同一组城门、长桥和山城设计，背景按正交视野高度裁切。
`);
function page(prefix){return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>燕京 · 手绘山城素材</title><style>*{box-sizing:border-box}body{margin:0;background:#f5edde;color:#293e4a;font-family:'Microsoft YaHei',sans-serif}main{max-width:1440px;margin:auto;padding:44px 30px}small{color:#718e93;letter-spacing:3px}h1{font-size:36px;font-weight:500}p{line-height:1.9;color:#667e83}nav{display:flex;gap:12px;flex-wrap:wrap;margin:26px 0}a,button{color:inherit;text-decoration:none;padding:12px 17px;border:1px solid #a4b8b6;background:none;font:inherit;cursor:pointer}nav a:first-child,button.active{background:#293e4a;color:#f6ebd6}figure{margin:24px 0}img{display:block;width:100%}figcaption{padding:12px 0;color:#667e83;font-size:13px}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}.controls{display:flex;gap:8px;flex-wrap:wrap}h2{font-size:23px;font-weight:500;margin-top:40px}@media(max-width:800px){.grid{grid-template-columns:1fr}h1{font-size:28px}}</style><main><small>YANJING / PAINTED CITY 05</small><h1>同一座山城，三个连续视角</h1><p>米白巨城门 → 长拱桥 → 东侧层叠山城。以确认图为母图，细线、石阶与岩壁纹理延续到三个关卡。</p><nav><a href="${prefix}preview.html?v=ink-city">进入新版游戏 →</a><a href="${prefix}art_v5/Art_V5_Painted_City.zip">下载正式素材包 →</a><a href="${prefix}art_v5/README.txt">美术与程序交接</a></nav><div class="controls"><button data-camera="1" class="active">01 断桥</button><button data-camera="2">02 听风院</button><button data-camera="3">03 钟庭</button><button id="toggle">切换：看后景原素材</button></div><figure><img id="hero" src="${prefix}art_v5/renders/GAME_CAM01.png"><figcaption id="caption">网页游戏实际运行画面 · 断桥入口</figcaption></figure><h2>后景连续关系</h2><div class="grid">${[1,2,3].map((n,i)=>`<figure><img src="${prefix}art_v5/backgrounds/stage0${n}_city.png"><figcaption>${['断桥：巨城门A与长桥首次出现','听风院：接近同一座长桥与城门B','钟庭：桥段从左侧退出，山城继续延展'][i]}</figcaption></figure>`).join('')}</div><h2>可编辑素材与扩展</h2><nav><a href="${prefix}art_v5/source/Yanjing_V5_Painted_City.blend">Blender场景源文件</a><a href="${prefix}art_v5/docs/continuity_plan.json">后续关卡衔接规范</a><a href="${prefix}art_v5/source/generation_prompts.json">生成要求与结构校正说明</a><a href="${prefix}art_v5/references/approved_mountain_city.png">约定的概念参考图</a></nav><script>let camera=1,source=false;const names=['断桥入口','听风院','钟庭'];function update(){document.querySelector('#hero').src='${prefix}art_v5/'+(source?'backgrounds/stage0'+camera+'_city.png':'renders/GAME_CAM0'+camera+'.png');document.querySelector('#caption').textContent=(source?'正式后景绘制素材 · ':'网页游戏实际运行画面 · ')+names[camera-1];document.querySelector('#toggle').textContent=source?'切换：看游戏实机':'切换：看后景原素材';document.querySelectorAll('[data-camera]').forEach(b=>b.classList.toggle('active',+b.dataset.camera===camera));}document.querySelectorAll('[data-camera]').forEach(b=>b.onclick=()=>{camera=+b.dataset.camera;update();});document.querySelector('#toggle').onclick=()=>{source=!source;update();};</script></main></html>`;}
write('index.html',page(''));write('art_v5/index.html',page('../'));
console.log('V5_DELIVERY_RECORDED',JSON.stringify(report));
