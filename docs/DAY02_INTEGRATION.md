# 神笔绘燕京：第二天美术接入

2026-11-25，分支：`codex/art-day02`，基础提交：803fc2b。

## 已接入

- Unity默认启动场景：`unity/Assets/Scenes/Day02_Yanjing.unity`。41个美术实例、11个场景使用的模型预制体；资产库共15个模型。
- 根目录`preview.html`已经加载实际GLB模型，保留原移动、搭桥、画圈、路线和碰撞数据。几何按材质和可动组批处理，基准179个模型绘制调用。
- 风轮、铜钟、门扇、石狮反馈由`Day02ArtDriver`驱动，原控制器继续管理门条件与通关。
- 修复原脚本的括号编译错误，修正铜钟内外表面的法线和薄壁几何。
- 钟庭机位降低俯角，并只隐藏遮挡前景的视觉组；碰撞和逻辑对象保留。

## 如何运行

Unity Hub添加`unity/`，使用6000.0.53f1，打开上述场景并Play。菜单`Yanjing > Build Day 02 scene`重新生成场景；批处理方法`BuildDay02.GenerateAndBuild`生成Windows开发包至`playable/`。

浏览器：仓库目录运行`node server.cjs 4176`，打开http://127.0.0.1:4176/preview.html 。也可直接用Chrome/Edge打开preview.html，模型数据已随脚本打包，无外部网络依赖。

WASD移动，P切换落笔，左键拖动，R重置，B白盒。浏览器顶部按钮可直接检查各区域；Unity F1—F4检查机位、F5恢复自动机位。

## 验证

- Unity脚本编译、场景生成和Windows构建通过。
- 构建出的程序以`-batchmode -artAcceptance`启动，门扇初始姿态、搭桥、两机关、错路返回、移动中重置和最终开门通过。
- `node source/check_preview.cjs`：19项输入及状态检查通过。
- `node source/check_art.cjs`：8项GLB接入检查通过。
- 实际浏览器拖动可生成第二天桥面；浏览器无捕获到的渲染错误。

截图：art_day02/renders/UNITY_*.png为Unity工程相机渲染；Blender图是资产组装参考。两者分开命名。

## 交付边界

这是第二天美术接入版，尚未通过陌生玩家10分钟时长验收。玩家角色仍为占位；声音、完整叙事结尾和进一步UI打磨属于后续工作。Windows开发构建在playable目录，未提交大型运行时文件到Git。

原2026-11-24的资产阶段文档保留作历史记录，本文件和day02_integration.json反映当前接入状态。
