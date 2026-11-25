# 神笔绘燕京：无声之晨

当前版本：**V3 高城门与精细排线建模**，按确认的城门设计图更新建筑。

- Unity 6000.0.53f1 工程：`unity/`，默认场景 `Assets/Scenes/ArtV3_Yanjing.unity`。
- 网页游戏：根目录运行 `node server.cjs 4176`，访问 http://127.0.0.1:4176/preview.html。
- 模型查看器：http://127.0.0.1:4176/art_v3/viewer.html，可旋转、缩放、演示门扇。
- 模型与 Blender 源文件：`art_v3/`。
- 完整交接：`docs/V3建模交接.txt`。
- 构建与回归结果：`docs/v3_integration.json`。

城门、城墙和钟楼重新建模；机关与石兽统一材质。角色仍使用占位模型。原有绘桥、画圈、分支路线与碰撞逻辑保留。

编辑器菜单 **Yanjing → Build V3 remodeled scene** 可重建场景。命令行方法 `BuildArtV3.GenerateAndBuild` 构建 Windows 包；生成的 `playable/Yanjing_ArtV3.exe` 使用 `-batchmode -artAcceptance` 运行回归。

程序验证：25项输入/状态、8项渲染、15组模型、6项原生源文件与7项实际浏览器检查通过；Unity运行包验证通过。体验时长尚未重新测定。

Day 01/02 的模型源文件和场景保留，历史说明位于对应目录。

网页画笔：点击「落笔模式」或按 P，然后仅按住左键拖画；P / Esc 收笔后用 WASD 移动。画笔不再使用右键组合。
