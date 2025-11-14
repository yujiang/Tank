import { _decorator, Component, Node, Prefab, instantiate, Vec2, Vec3 } from 'cc';
import { LevelRepository } from '../data/LevelRepository';
import { EntityFactory } from './EntityFactory';
import { EnemySpawnPointConfig, LevelSchema } from '../core/GameTypes';
import { GameEvent, GameEventBus } from '../core/GameEvents';
import { BaseFortress } from '../entities/BaseFortress';
import { EnemySpawnPoint } from '../entities/EnemySpawnPoint';

const { ccclass, property } = _decorator;

@ccclass('LevelManager')
export class LevelManager extends Component {
    @property(Prefab)
    public playerTankPrefab: Prefab | null = null;

    @property([Prefab])
    public enemyTankPrefabs: Prefab[] = [];

    @property({ type: Node })
    public battlefieldRoot: Node | null = null;

    @property({ type: Node })
    public baseNode: Node | null = null;

    private repository = new LevelRepository();
    private entityFactory = new EntityFactory();
    private currentLevel: LevelSchema | null = null;
    private remainingLives = 0;
    private remainingEnemyQuota = 0;
    private spawnPointEntities: EnemySpawnPoint[] = [];
    private activeEnemies: Map<string, Node> = new Map();

    public async loadLevel(id: string) {
        this.currentLevel = await this.repository.load(id);
        this.resetLevelState();
        this.setupBattlefield(this.currentLevel);
        this.spawnPlayerTanks();
        this.startEnemySpawners();
    }

    onLoad() {
        this.registerEventListeners();
    }

    onDestroy() {
        this.unregisterEventListeners();
        this.stopEnemySpawners();
        this.activeEnemies.clear();
    }

    private setupBattlefield(level: LevelSchema) {
        if (!this.battlefieldRoot) {
            this.battlefieldRoot = new Node('Battlefield');
            this.node.addChild(this.battlefieldRoot);
        }
        // TODO: 根据 level.map 构建地形
        console.log(`[LevelManager] setup map ${level.map}`);
        if (this.baseNode && !this.baseNode.getComponent(BaseFortress)) {
            this.baseNode.addComponent(BaseFortress);
        }
    }

    private spawnPlayerTanks() {
        if (!this.currentLevel || !this.playerTankPrefab || !this.battlefieldRoot) {
            return;
        }

        this.currentLevel.playerSpawns.forEach((pos, index) => {
            const tankNode = instantiate(this.playerTankPrefab);
            tankNode.setPosition(new Vec3(pos.x, pos.y, 0));
            this.battlefieldRoot!.addChild(tankNode);
            this.entityFactory.bindPlayerTank(tankNode, index);
        });
        this.remainingLives = this.currentLevel.maxLives;
    }

    private startEnemySpawners() {
        if (!this.currentLevel || !this.battlefieldRoot) {
            return;
        }

        const spawnPoints = this.resolveEnemySpawnPoints();
        if (!spawnPoints.length) {
            console.warn('[LevelManager] enemy spawn points missing in level schema');
            return;
        }

        if (!this.enemyTankPrefabs.length) {
            console.warn('[LevelManager] enemy tank prefabs are empty, cannot spawn enemies');
            return;
        }

        this.remainingEnemyQuota = this.resolveEnemyQuota(spawnPoints);

        const spawnInterval = this.currentLevel.spawnInterval ?? 10;
        spawnPoints.slice(0, 3).forEach((point, index) => {
            const config: EnemySpawnPointConfig = {
                id: `spawn_${index}`,
                position: point,
                interval: spawnInterval,
            };
            const spawnPoint = this.createSpawnPointEntity(config);
            if (spawnPoint) {
                this.spawnPointEntities.push(spawnPoint);
                spawnPoint.triggerImmediateSpawn();
            }
        });
    }

    private spawnEnemyAtPoint(point: Vec2) {
        if (this.remainingEnemyQuota <= 0) {
            this.stopEnemySpawners();
            this.tryCompleteLevel();
            return;
        }

        const prefabIndex = Math.floor(Math.random() * this.enemyTankPrefabs.length);
        const prefab = this.enemyTankPrefabs[prefabIndex];
        if (!prefab) {
            return;
        }

        const enemyNode = instantiate(prefab);
        enemyNode.setPosition(new Vec3(point.x, point.y, 0));
        this.battlefieldRoot?.addChild(enemyNode);
        const aiVariants: Array<'patrol' | 'aggressive' | 'sniper'> = ['patrol', 'aggressive', 'sniper'];
        const aiProfile = aiVariants[Math.floor(Math.random() * aiVariants.length)];
        this.entityFactory.bindEnemyTank(enemyNode, aiProfile);
        this.activeEnemies.set(enemyNode.uuid, enemyNode);

        this.remainingEnemyQuota -= 1;
        if (this.remainingEnemyQuota <= 0) {
            this.stopEnemySpawners();
        }
    }

    private registerEventListeners() {
        GameEventBus.on(GameEvent.PlayerDestroyed, this.handlePlayerDestroyed, this);
        GameEventBus.on(GameEvent.EnemyDestroyed, this.handleEnemyDestroyed, this);
        GameEventBus.on(GameEvent.BaseDestroyed, this.handleBaseDestroyed, this);
    }

    private unregisterEventListeners() {
        GameEventBus.off(GameEvent.PlayerDestroyed, this.handlePlayerDestroyed, this);
        GameEventBus.off(GameEvent.EnemyDestroyed, this.handleEnemyDestroyed, this);
        GameEventBus.off(GameEvent.BaseDestroyed, this.handleBaseDestroyed, this);
    }

    private handlePlayerDestroyed() {
        this.remainingLives = Math.max(0, this.remainingLives - 1);
        console.log(`[LevelManager] 玩家死亡, 剩余生命: ${this.remainingLives}`);
        if (this.remainingLives <= 0) {
            this.onGameOver('玩家生命耗尽');
            return;
        }
        this.scheduleOnce(() => this.respawnPlayer(), 1);
    }

    private respawnPlayer() {
        if (!this.currentLevel || !this.playerTankPrefab || !this.battlefieldRoot) {
            return;
        }
        const spawnPoint = this.currentLevel.playerSpawns[0] ?? new Vec2(0, 0);
        const playerNode = instantiate(this.playerTankPrefab);
        playerNode.setPosition(new Vec3(spawnPoint.x, spawnPoint.y, 0));
        this.battlefieldRoot.addChild(playerNode);
        this.entityFactory.bindPlayerTank(playerNode, 0);
    }

    private handleEnemyDestroyed(enemyId: string) {
        if (this.activeEnemies.has(enemyId)) {
            this.activeEnemies.delete(enemyId);
        }
        this.tryCompleteLevel();
    }

    private handleBaseDestroyed() {
        this.onGameOver('基地被摧毁');
    }

    private tryCompleteLevel() {
        if (this.remainingEnemyQuota <= 0 && this.activeEnemies.size === 0) {
            this.onLevelCompleted();
        }
    }

    private onLevelCompleted() {
        this.stopEnemySpawners();
        console.log('[LevelManager] 关卡胜利!');
        // TODO: 进入结算或下一关
    }

    private onGameOver(reason: string) {
        this.stopEnemySpawners();
        console.warn(`[LevelManager] 游戏失败: ${reason}`);
        // TODO: 触发 UI 或重试逻辑
    }

    private stopEnemySpawners() {
        this.spawnPointEntities.forEach((spawnPoint) => {
            spawnPoint.disableSpawning();
            spawnPoint.node.destroy();
        });
        this.spawnPointEntities = [];
    }

    private resetLevelState() {
        this.stopEnemySpawners();
        this.activeEnemies.clear();
        this.remainingEnemyQuota = 0;
        this.remainingLives = 0;
    }

    private resolveEnemySpawnPoints(): Vec2[] {
        if (!this.currentLevel) {
            return [];
        }
        if (this.currentLevel.enemySpawnPoints?.length) {
            return this.currentLevel.enemySpawnPoints;
        }
        if (!this.currentLevel.enemyWaves?.length) {
            return [];
        }
        const unique: Vec2[] = [];
        this.currentLevel.enemyWaves.forEach((wave) => {
            wave.enemies.forEach((enemy) => {
                if (!unique.some((point) => point.equals(enemy.spawnPoint))) {
                    unique.push(enemy.spawnPoint);
                }
            });
        });
        return unique;
    }

    private resolveEnemyQuota(spawnPoints: Vec2[]): number {
        if (!this.currentLevel) {
            return 0;
        }
        if (this.currentLevel.totalEnemyCount && this.currentLevel.totalEnemyCount > 0) {
            return this.currentLevel.totalEnemyCount;
        }
        const wavesTotal = this.currentLevel.enemyWaves?.reduce((sum, wave) => sum + wave.enemies.length, 0) ?? 0;
        if (wavesTotal > 0) {
            return wavesTotal;
        }
        return Math.max(3, spawnPoints.length) * 4;
    }

    private createSpawnPointEntity(config: EnemySpawnPointConfig): EnemySpawnPoint | null {
        if (!this.battlefieldRoot) {
            return null;
        }
        const node = new Node(`EnemySpawnPoint_${config.id}`);
        node.setPosition(new Vec3(config.position.x, config.position.y, 0));
        this.battlefieldRoot.addChild(node);
        const spawnPoint = node.addComponent(EnemySpawnPoint);
        spawnPoint.initialize(config, this.handleSpawnRequested.bind(this));
        return spawnPoint;
    }

    private handleSpawnRequested(spawnPoint: EnemySpawnPoint) {
        this.spawnEnemyAtPoint(spawnPoint.getPosition());
    }
}

