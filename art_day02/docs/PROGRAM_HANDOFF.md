# 第二天美术：程序接入契约

## 文件与坐标

- GLB：`models/*.glb`，glTF标准右手坐标、Y向上。FBX供Unity等引擎使用。
- Blender：`source/Yanjing_Art_Day02_Library.blend` 为可编辑资产库；`...Assembly.blend` 为三个区域的静态组装。
- `asset_manifest.json` 为尺寸、原点、朝向及可动节点的权威清单。石狮GLB的正面是-Z，路牌正面是+Z；按需要旋转根节点，不要改网格本身。
- `scene_placements.json` 同时给出第一天的Unity语义坐标及对应glTF坐标。使用`position_gltf`时不再额外翻转Z；使用Unity导入FBX时先核对导入器轴向，避免二次翻转。
- `scale_blender`与`scale_gltf`轴序不同。不要互换。

## 先做这五件事

1. 把资产复制至项目独立美术目录，暂不替换旧资源。可使用根目录的`Install-ArtDay02.ps1`；它会检查项目类型并拒绝覆盖已有目标。
2. 导入地板、桥和石狮，确认1米尺度、地面高度、桥面宽度和朝向。
3. 以原逻辑对象为父节点，只替换其视觉子节点，保留机关ID、碰撞、触发器和状态机。
4. 绑定下表可动节点，并在重置时恢复初始局部旋转。
5. 按原三台固定镜头检查遮挡，再回归搭桥、唤醒、门条件、错路和重置。

## 可动节点

| 资产 | 节点 | 用法 |
|---|---|---|
| PROP_WINDWHEEL | Rotor_Pivot | 围绕清单轴旋转45—70度/秒 |
| PROP_WINDWHEEL | Flag_Pivot | 可选小幅摆动，不做布料模拟 |
| PROP_BELL_SMALL | BellBody_Pivot | 悬点摆动约±8度，停止时回0 |
| ENV_GATE_5M | DoorHinge_L / DoorHinge_R | 两扇门从0度打开到约±90度 |
| ENV_BELLTOWER | TowerBell_Pivot | 撞钟时一次轻摆 |
| CHR_STONE_LION | 资产根节点 | 沿已有路径平移，可选1厘米上下起伏 |

可动轴优先使用`animated_parts[].axis_gltf`；`pivot_blender`用于美术编辑，不能直接当作Y向上的游戏坐标。

## 第一天天白盒逻辑ID的视觉替换

| 逻辑组 | 第二天资产 |
|---|---|
| WIND01 / WIND03 | PROP_WINDWHEEL |
| BELL01 | PROP_BELL_SMALL |
| STOP01 / STOP03 | PROP_STOP_PLATFORM |
| CUB01 / LION03 | CHR_STONE_LION，幼兽缩放复用 |
| SC01入口／出口框、SC02出口框 | ENV_GATE_5M |
| 三条分支路牌 | PROP_SIGN_WIND / RING / STOP |
| P01_BRIDGE、三条P03桥 | PROP_INK_BRIDGE |
| TOWER03 | ENV_BELLTOWER |

## 碰撞与性能

- 用简单盒体、胶囊或原白盒碰撞。描线曲线、卷鬃、门环不生成碰撞。
- 地板顶面与桥面原点Y=0，厚度向下；墙、柱、石狮为底部中心。屋顶原点是挂接面。
- GLB线条已转为几何。避免再加第二套同等粗细的描边；可以按镜头选择是否保留`INK_`或`OUTLINE_`节点。
- 清单三角面数包含导出的描线。模型检视器不等于最终游戏性能测试；批处理、实例化与LOD按实际引擎再处理。

## 镜头遮挡

钟庭镜头中前景的SC02出口门和相邻后墙可能遮挡中央石狮。组装预览在CAM03隐藏这些视觉组，用于验证谜题构图。正式实现可以淡出或隐藏对应视觉，但保留门状态与碰撞。规则在`camera_cutaway`中记录，按逻辑ID或前缀匹配。

钟庭镜头高度由23m降至15m，保留目标点与正交宽度，使屋檐下的铜钟可见。最终机位以第二天`scene_placements.json`中的cameras为准，不直接复制第一天源机位。

## 不要从静态组装反推机关状态

组装图为了查看通路，门扇打开、所有桥显示。正式运行应按既有状态机初始化：桥隐藏，门关闭，石狮沉睡。美术替换不应改变符号含义、合法端点、路线选择或通关条件。

## 仓库接入状态

2026-11-25已接入Unity场景和浏览器游戏预览，原碰撞与逻辑ID保留。详见仓库docs/DAY02_INTEGRATION.md。
