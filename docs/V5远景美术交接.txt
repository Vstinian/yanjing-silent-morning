神笔绘燕京：无声之晨 — V5 正式手绘远景素材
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
