神笔绘燕京：无声之晨 — V3 建模交接
完成日期：2026-11-26

本次造型：
按 approved_gate_v3.png 重建高城台、拱券门洞、双层重檐城楼、灰砖垛墙、屋面和钟楼。其余机关与石兽保留已有造型，统一为低饱和配色。城门含真实贯通拱券和独立门扇转轴；局部细排线与粗细结构线为几何体，Unity / 浏览器另有表面排线材质。

主要文件：
source/Yanjing_Art_V3_Library.blend：可编辑模型库。
source/Yanjing_Art_V3_Assembly.blend：静态关卡美术装配。
models/*.glb、models/*.fbx：15 组通用模型。
asset_manifest.json：单位、尺寸、轴心和可动部件。
scene_placements.json：45 个实例、4 个固定镜头和可见性掩码。
viewer.html：可旋转、缩放和演示开门的实际 GLB 查看器。
renders/UNITY_*.png：实际 Unity 场景镜头渲染（不含游戏界面）。
renders/BROWSER_*.png：实际浏览器运行截图（含界面）。

程序接入：
Unity 使用仓库 unity/ 工程，默认场景 Assets/Scenes/ArtV3_Yanjing.unity。编辑器菜单 Yanjing / Build V3 remodeled scene 重新生成场景；批处理方法 BuildArtV3.GenerateAndBuild 构建 Windows 包。
FBX 位于 Assets/ArtV3/Models，材质与 Prefab 位于 Generated，排线 Shader 位于 Shaders。
网页预览：仓库根目录 node server.cjs 4176，然后访问 http://127.0.0.1:4176/preview.html。
网页模型查看：http://127.0.0.1:4176/art_v3/viewer.html。

坐标与状态：
米制。Blender Z 向上，GLB/FBX 导出为 Y 向上。地面和桥面轴心在顶面，建筑在底部中心。城门通行净宽5米，含檐饰总高约15.3米。不要把 FBX 自动网格碰撞当作原关卡碰撞；原有逻辑对象继续负责道路、机关、门禁和通关。
门扇已修正为绕世界竖轴开合，不能按 FBX 节点的局部 Y 轴直接旋转。
visible_camera_mask 的第 n 位对应第 n 个镜头；游玩时前景遮挡墙剖切，总览保留完整外观。隐藏的是美术物件，碰撞与机关状态保留。

重生成顺序：
1. Blender 执行 source/remodel_v3.py（从上一版模型库建立 V3；约数分钟）。
2. 仓库 node source/prepare_v3.cjs，node source/update_v3_runtime.cjs。
3. Blender 执行 source/build_assembly_v3.py，得到美术装配和静态镜头。
4. Unity 执行 BuildArtV3.GenerateAndBuild，再运行生成的 Yanjing_ArtV3.exe -batchmode -artAcceptance。
refine_supports_v3.py 是本次增量修正工具；最新 remodel_v3.py 已含同样的斗拱高度修正，新生成时不再重复执行。

验收：
15组GLB/FBX、根节点与转轴检查通过；Blender 原生几何6项检查通过；渲染与状态8项检查通过；独立浏览器实际拖线、画圈及通关7项检查通过；Unity构建与运行回归通过。
本次未进行陌生玩家的10分钟体验时长校准。
