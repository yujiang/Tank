# 坦克大战核心架构

## 总体思路
- **类型**：单人闯关为基础，预留 P2P/Relay 联网同步能力。
- **引擎**：Cocos Creator 3.8.x，TypeScript 编写，节点体系基于 2D 渲染。
- **数据驱动**：关卡、单位、武器等使用 JSON/Scriptable 数据，以便编辑器热更新与版本可控。

## 模块划分
| 层级 | 说明 | 代表脚本 |
| --- | --- | --- |
| 表现层 | 负责节点树、动画、UI。 | `GameApp`, `Battlefield`, UI prefab |
| 游戏逻辑层 | 管理关卡、实体、碰撞、投射体。 | `LevelManager`, `TankController`, `BulletSystem` |
| 数据层 | 读取/缓存配置，提供序列化。 | `ConfigProvider`, `LevelSchema` |
| 跨战斗服务 | 联机、存档、调试。 | `NetworkSyncSystem`, `SaveService` |

## 关键流程
1. `GameApp` 启动 → 初始化配置、对象池、事件总线。
2. `LevelManager` 解析关卡 JSON，组装地形与刷怪计划。
3. `EntityFactory` 根据 schema 生成 `PlayerTank`, `EnemyTank`，并注册到 `Battlefield`.
4. 战斗循环：
   - 输入子系统驱动 `PlayerTank`.
   - AI 子系统驱动 `EnemyTank`.
   - `BulletSystem` 更新弹道并通过 `CollisionSystem` 判定。
   - `HealthComponent` 处理死亡 → 通知 `LevelManager`.
5. 关卡结束 → 回收节点，对进度进行本地存档，若联网则同步结果。

## 数据契约
```ts
interface LevelSchema {
  id: string;
  map: string;          // 地图资源名
  playerSpawns: Vec2[];
  enemyWaves: EnemyWave[];
}
```

## 联机扩展
- 采用状态同步（State Sync）骨架：`NetworkSyncSystem` 只在启用联网时挂载。
- 抽象输入与状态：`InputSnapshot`、`WorldSnapshot`。
- 未来可接入 WebSocket/Relay，通过序列化组件层数据完成同步。

## 开发建议
- 单元/集成测试重点在逻辑层，可使用 Cocos Test Runner 或脚本化测试。
- 地图与关卡编辑建议使用 Tiled/自定义编辑器并导入 JSON。
- 以事件驱动 + 组件化方式保持扩展性，避免在节点脚本中堆叠过多职责。


