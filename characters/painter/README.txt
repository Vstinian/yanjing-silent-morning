补画人角色 · 第二版重制

基于确认的角色设定图，重做成人修长比例和步态。
比例：身高约 1.902 米，头高约 0.26 米；肩线 1.49 米、髋关节 0.94 米。
形象：米白布头巾、短颈高领、薄肩布、朱红长袍、深蓝裤鞋、斜挎袋与神笔。
5196 个三角面（包括细轮廓）；16 个父子关节。

试玩
在项目根目录运行 node server.cjs 4178
游戏：http://127.0.0.1:4178/preview.html
人物展示：http://127.0.0.1:4178/characters/painter/index.html
展示页可切换正、侧、背面，查看待机、行走和提笔，支持慢动作与暂停。
离线版：playable/Day3/神笔绘燕京.html
原生版：playable/Yanjing_ArtV6.exe

模型与动作
source/CHR_PAINTER.blend：完整可编辑源文件。
source/build_painter.py：稳定建模入口，执行 build_painter_v2.py。
models/CHR_PAINTER.glb / .fbx：同一版模型的网页与 Unity 文件。
reference.png：确认图。docs/model.json：尺寸与层级。
runtime.js / unity/Assets/Characters/Painter/PainterAvatar.cs：两端等效动作逻辑。
动作使用分层关节和双连杆腿部 IK：屈膝、踝部起落、对侧摆臂、屈肘、骨盆承重及胸肩反向旋转。
移动停止会平滑回到待机；画笔模式通过肩、肘、腕的组合抬起神笔。
袍摆与头巾尾部使用轻量顶点变形；长袍内的腿部设置衣物遮挡以避免穿插。
本版使用分件层级关节与局部网格变形，不是蒙皮骨骼动画。
角色视觉更新不修改玩家碰撞体、谜题状态或关卡镜头。

重新生成
blender -b --python characters/painter/source/build_painter.py
node source/prepare_painter.cjs
Unity 构建入口：BuildArtV6.GenerateAndBuild。
FBX 必须启用 Read/Write；PainterModelImporter 和构建脚本自动配置。

验证与实际素材
source/check_painter_gait.cjs：采样实际渲染关节，检查脚底接近地面、抬脚、屈膝与伸膝。
renders/WALK_SIDE.webm：实际 WebGL 侧面行走录像。
renders/MODEL_* / GAME_* / UNITY_MODEL.png：三维截图。
docs/browser_validation.json / gait_validation.json / unity_validation.json：验证记录。
保留原有移动、画笔快捷键、手札、暂停、提示和三关通关回归。
