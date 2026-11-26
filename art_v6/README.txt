神笔绘燕京 · V6 色面山城
更新日期：2026-11-27

本次已经接入真实游戏，不是用整幅概念图覆盖游戏画面。
网页版：http://127.0.0.1:4176/preview.html?v=flat-city
实机与素材对照：http://127.0.0.1:4176/art_v6/index.html

美术变化
1. 按最新六张确认图统一色板：蓝灰屋顶、暖灰城墙、暖色砂石地面、陶红木构与金色铜钟。
2. 前景采用清晰平涂和块状冷色阴影，去掉无限重复的横向排线与岩壁贴图噪点；保留结构轮廓、符号、裂隙。
3. 真实模型、机关、地面接收投影。铜钟与红木在阴影中保留本色。
4. 新的山体模型将510块细碎扇形石面改为更完整的平面，地面顶面与道路、碰撞不变，山体仍延伸到约-52米。
5. 三关分别使用独立后景；保留指定的青灰细长背景城门与拱桥，撤下旧版过亮、过大的白色门楼。
6. 背景使用同一城市的地标和山崖体系，保持同一正交投影与景深层次。背景按视野高度锁定、居中裁切，窗口变窄不拉伸画面。
7. 门、风轮、铜钟、石狮和桥仍为真实可运动模型，三关逻辑及P/左键画笔操作保持。

关键文件
backgrounds/stage01_city.png ~ stage03_city.png：可直接使用的三关纯背景；不包含烘焙进图片的玩家或机关。
models/ENV_MOUNTAIN_FOUNDATION.glb、.fbx：新版平整石面的山体模型。
source/Yanjing_V6_Styled_Library.blend：模型与材料可编辑源文件。
palette.json：网页与Unity共同使用的色板。
references/：六张最新美术确认图；仅作为参考，不作为游戏前景贴图。
renders/GAME_CAM01.png ~ GAME_CAM04.png：网页真实运行截图。
renders/UNITY_CAM*.png：Unity真实模型与绘景渲染截图。
docs/continuity_plan.json：后续关卡的背景与色彩衔接规则。
source/generation_prompts.json：三张纯背景的完整生成提示词，使用内置imagegen。
docs/integration.json：最终构建与回归结果。

程序接入
网页入口：preview.html；视觉代码：source/visual_style.js、shadow_renderer.js、art_models.js、backdrop_renderer.js。
新版山体替换脚本：art_v6/source/assets_patch.js；其余模型继续复用art_v4/source/assets_data.js。
Unity默认场景：Assets/Scenes/ArtV6_Yanjing.unity。
Unity新增素材：Assets/ArtV6；其余FBX继续复用Assets/ArtV4/Models；绘景控制器复用Assets/ArtV5/Scripts。
Unity菜单：Yanjing / Build V6 flat-color scene；批处理：BuildArtV6.GenerateAndBuild。
Windows运行包：playable/Yanjing_ArtV6.exe，与同目录_Data、UnityPlayer等运行依赖一起使用。
更新PNG、色板或山体模型后，运行node source/prepare_v6.cjs，再重新构建Unity。
修改山体模型源生成逻辑时：Blender -b -t 4 --python art_v6/source/style_models.py，然后运行上述准备脚本。
不要删除旧ArtV4/ArtV5依赖目录；新版只替换其中明确列出的资源。

素材包是美术与交接包，不是单独的完整游戏工程；运行游戏使用仓库中的preview.html或Unity项目。
本轮仅在本地更新，没有执行Git上传。

