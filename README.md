# 神笔绘燕京：无声之晨

## 网页交付版

完整包位于 `playable/神笔绘燕京-网页交付版.zip`。解压后打开 `Build/神笔绘燕京.html`。包内有操作说明、实机演示、截图、已知问题、来源、源码快照与试玩记录表。

本机 Chrome（1280×720）与 Edge（1920×1080）均已从标题离线通关并重开。两名陌生玩家独立通关与第二台电脑复测待登记。复验及归档入口为 `source/check_web_release.cjs` 与 `source/package_web_release.py`。玩家操作见 `docs/web-release/README.txt`。

## Day 3 程序试玩

在项目目录双击 `playable/Day3/神笔绘燕京.html` 可离线试玩（Chrome 或 Edge）。重建该单文件运行 `python source/build_day3_web.py`。开发预览仍使用下方的本地服务器。

WASD 移动，P 落笔，左键拖画，P 或 Esc 收笔。Tab 打开手札并暂停，H 逐级提示，R 重置当前谜题。止路停驻时在中央起点附近按 E 召回。门开后走进钟楼完成体验。完整重开需要确认。网页美术检查入口使用 `preview.html?inspect`。

Day 3 的符号取自项目既有路径，对象小图来自 Day 2 模型渲染，十个声音由 `source/build_day3_media.py` 合成。Unity 使用相同的卡片和声音；原生构建方法仍为 `BuildArtV5.GenerateAndBuild`。本次未生成原生运行包。

**M3 真人试玩待记录。** 请未读策划的玩家自行从标题开始，只说明基本键位。每人记录首次通关用时、首次搭桥用时、卡点与求助位置、尝试过的支路、H 提示次数，以及玩家自己给出的选路依据。至少一人无口头指导通关后登记 M3 结果。

## V5 美术基线

当前版本：**V5 手绘山城远景**，三维前景配三关正式后景绘景，保留约定图中的细线、层叠石阶、米白城墙与陶色拱券。

- 试玩：运行 `node server.cjs 4176`，打开 http://127.0.0.1:4176/preview.html?v=ink-city。
- 素材与交接：`art_v5/README.txt`；衔接规范：`art_v5/docs/continuity_plan.json`。
- Unity场景：`unity/Assets/Scenes/ArtV5_Yanjing.unity`，构建方法 `BuildArtV5.GenerateAndBuild`。
- Blender：`art_v5/source/Yanjing_V5_Painted_City.blend`。
- 验证：`docs/v5_integration.json`。

按P落笔，仅用左键绘制；P/Esc收笔，WASD移动。断桥、听风院、钟庭共用同一组城门、长桥和山城设计，背景按正交视野高度裁切。
