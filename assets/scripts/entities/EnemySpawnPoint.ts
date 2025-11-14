import { _decorator, Component, Vec2 } from 'cc';
import { EnemySpawnPointConfig } from '../core/GameTypes';

const { ccclass, property } = _decorator;

type SpawnRequestHandler = (point: EnemySpawnPoint) => void;

@ccclass('EnemySpawnPoint')
export class EnemySpawnPoint extends Component {
    @property
    public id = '';

    @property
    public spawnInterval = 10;

    @property
    public initialDelay = 0;

    private cooldown = 0;
    private active = false;
    private spawnCallback: SpawnRequestHandler | null = null;
    private spawnPosition: Vec2 = new Vec2();

    initialize(config: EnemySpawnPointConfig, callback: SpawnRequestHandler) {
        this.id = config.id || this.node.uuid;
        this.spawnInterval = config.interval;
        this.initialDelay = config.initialDelay ?? 0;
        this.spawnPosition = config.position.clone();
        this.spawnCallback = callback;
        this.cooldown = this.initialDelay;
        this.active = true;
    }

    update(deltaTime: number) {
        if (!this.active || !this.spawnCallback) {
            return;
        }
        this.cooldown -= deltaTime;
        if (this.cooldown > 0) {
            return;
        }
        this.spawnCallback(this);
        this.cooldown = this.spawnInterval;
    }

    triggerImmediateSpawn() {
        if (!this.active || !this.spawnCallback) {
            return;
        }
        this.spawnCallback(this);
        this.cooldown = this.spawnInterval;
    }

    disableSpawning() {
        this.active = false;
    }

    getPosition(): Vec2 {
        return this.spawnPosition;
    }
}

