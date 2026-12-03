# 神笔绘燕京：无声之晨

Windows 1.0.1 修复 2：已修复人物网格下沉、待机弹动、灰色提示框，以及画圈后立即打开手札未记录的问题。验证记录见 `docs/windows-fix/`。网页和 Windows 均已修复城门碰撞，详见 `docs/gate-fix/`。

统一发布版本：**2026-12-03-gate-collision-fix3**。`main` 是唯一的开发基准，原 `codex/art-v5-painted-city` 分支同步为相同版本。此版本同时包含 V6 场景美术、Day 3 玩法和第二版人物；新 clone 直接使用 `main`，无需再切换旧美术分支。

已构建的试玩包见 [releases/README.md](releases/README.md)，版本、源码校验值与包校验值见 [docs/current_release.json](docs/current_release.json)。运行包请完整解压，避免与旧版本的 DLL 或 Data 文件夹混用。

角色已重制为“补画人”第二版：按设定图调整约七头身比例，重做米白布头巾、薄肩布、朱红长袍、画袋和神笔。网页版与 Unity 使用同一三维模型，16 个层级关节实现屈膝、脚掌起落、摆臂、重心转移和提笔，衣摆随步态变形。素材、可编辑源文件与接入说明见 `characters/painter/README.txt`；预览入口 `characters/painter/index.html` 支持慢动作与暂停。

当前版本：**V6 色面山城**。按最新六张美术图统一平涂色板、清晰轮廓与冷色投影，使用青灰细长门楼及拱桥的三关后景。

## 网页交付版

先运行 `python source/build_day3_web.py` 生成合并版离线游戏，再按 `source/package_web_release.py` 归档完整网页交付包。本地运行包在 `playable/` 下生成；统一发布的网页及 Windows 压缩包随仓库保存在 `releases/`。

合并版已通过Edge离线标题、手札暂停、提示、机关观察卡与重开检查（1280×720和1856×850），以及浏览器机关通关与Unity原生回归。检查记录见 `docs/merged_offline_validation.json`、`docs/v6_integration.json`。Chrome、两名陌生玩家独立通关与第二台电脑复测仍需针对合并版登记；既有交付记录保留于 `docs/web-release/`。

## Day 3 程序试玩

在项目目录双击 `playable/Day3/神笔绘燕京.html` 可离线试玩（Chrome 或 Edge）。重建该单文件运行 `python source/build_day3_web.py`。开发预览仍使用下方的本地服务器。

WASD 移动，P 落笔，左键拖画，P 或 Esc 收笔。Tab 打开手札并暂停，H 逐级提示，R 重置当前谜题。止路停驻时在中央起点附近按 E 召回。门开后走进钟楼完成体验。完整重开需要确认。网页美术检查入口使用 `preview.html?inspect`。

Day 3 的符号取自项目既有路径，对象小图来自 Day 2 模型渲染，十个声音由 `source/build_day3_media.py` 合成。Unity 使用相同的卡片和声音；原生构建方法为 `BuildArtV6.GenerateAndBuild`。合并版已重新构建并通过原生回归。

**M3 真人试玩待记录。** 请未读策划的玩家自行从标题开始，只说明基本键位。每人记录首次通关用时、首次搭桥用时、卡点与求助位置、尝试过的支路、H 提示次数，以及玩家自己给出的选路依据。至少一人无口头指导通关后登记 M3 结果。

## 当前美术与运行

当前为V6平涂美术，保留Day 3的标题、手札、逐级提示、暂停、音效与谜题恢复逻辑。

- 试玩：运行 `node server.cjs 4176`，打开 http://127.0.0.1:4176/preview.html?v=flat-city。
- 实机与确认图对照：`art_v6/index.html`。
- 美术接入与素材：`art_v6/README.txt`；色板：`art_v6/palette.json`；关卡衔接：`art_v6/docs/continuity_plan.json`。
- Unity场景：`unity/Assets/Scenes/ArtV6_Yanjing.unity`；构建：`BuildArtV6.GenerateAndBuild`。
- 更新素材定义：`node source/prepare_v6.cjs`。
- Blender模型源：`art_v6/source/Yanjing_V6_Styled_Library.blend`。
- 回归结果：`docs/v6_integration.json`。

P进入落笔，仅用左键绘制；P/Esc收笔，WASD移动。地面高度、道路、碰撞、机关与通关流程保留。

V6继续依赖ArtV4的建筑与机关模型及ArtV5的后景控制器，请保留旧资源目录。当前接入代码包含真实投影与新版山体GLB替换，不以整张概念图覆盖游戏交互。

2026-12-03：城门碰撞修复。根据实际模型补齐门墩及开/关门扇阻挡，门洞可正常通行。两个试玩压缩包与本地运行目录均已更新。
