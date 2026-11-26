# 神笔绘燕京：无声之晨

当前版本：**V6 色面山城**。按最新六张美术图统一平涂色板、清晰轮廓与冷色投影，使用青灰细长门楼及拱桥的三关后景。

- 试玩：运行 `node server.cjs 4176`，打开 http://127.0.0.1:4176/preview.html?v=flat-city。
- 实机与确认图对照：`art_v6/index.html`。
- 美术接入与素材：`art_v6/README.txt`；色板：`art_v6/palette.json`；关卡衔接：`art_v6/docs/continuity_plan.json`。
- Unity场景：`unity/Assets/Scenes/ArtV6_Yanjing.unity`；构建：`BuildArtV6.GenerateAndBuild`。
- 更新素材定义：`node source/prepare_v6.cjs`。
- Blender模型源：`art_v6/source/Yanjing_V6_Styled_Library.blend`。
- 回归结果：`docs/v6_integration.json`。

P进入落笔，仅用左键绘制；P/Esc收笔，WASD移动。地面高度、道路、碰撞、机关与通关流程保留。

V6继续依赖ArtV4的建筑与机关模型及ArtV5的后景控制器，请保留旧资源目录。当前接入代码包含真实投影与新版山体GLB替换，不以整张概念图覆盖游戏交互。
