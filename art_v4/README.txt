神笔绘燕京：无声之晨 — V4 山体与远景美术交接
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
