# 神笔绘燕京：无声之晨

当前版本：**V4 山体与远景山城**，按确认的概念图更新游戏内三维美术。

- 启动网页：`node server.cjs 4176`，打开 http://127.0.0.1:4176/preview.html。
- 模型查看：http://127.0.0.1:4176/art_v4/viewer.html。
- Unity：`unity/Assets/Scenes/ArtV4_Yanjing.unity`，版本6000.0.53f1。
- 可编辑Blender、GLB/FBX、参考图、实际截图与验证：`art_v4/`。
- 交接：`docs/V4美术交接.txt`。构建：`BuildArtV4.GenerateAndBuild`。

地面顶面与机关保持原坐标；下方新增52米山体，远景与前景采用同一正交镜头。画笔按P进入、仅用左键拖画，P/Esc收笔，再用WASD移动。

网页版及Unity构建、实际运行回归均通过。当前角色仍为占位模型，未重新校准陌生玩家体验时长或跨设备帧率。
