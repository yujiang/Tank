import { _decorator, Vec2 } from 'cc';
import { TankController } from './TankController';
import { EnemyAIProfile } from '../core/GameTypes';
import { GameConfig } from '../core/GameConfig';
import { BulletSystem } from '../systems/BulletSystem';
import { GameEvent, GameEventBus } from '../core/GameEvents';

const { ccclass } = _decorator;

@ccclass('EnemyTank')
export class EnemyTank extends TankController {
    public aiProfile: EnemyAIProfile = 'patrol';
    private moveInput: Vec2 = new Vec2(0, -1);
    private bulletSystem: BulletSystem | null = null;
    private fireTimer = 0;

    onEnable() {
        this.bulletSystem = this.getComponent(BulletSystem) ?? this.node.addComponent(BulletSystem);
    }

    initFromConfig() {
        this.applyStats(GameConfig.ENEMY_STATS.grunt);
    }

    update(deltaTime: number) {
        super.update(deltaTime);
        this.runAI(deltaTime);
        this.translate(this.moveInput, deltaTime);
        this.fireTimer += deltaTime;
        if (this.fireTimer >= 1 && this.bulletSystem) {
            this.bulletSystem.fire(this.direction, this.node.position);
            this.fireTimer = 0;
            this.fireCooldown = GameConfig.ENEMY_STATS.grunt.fireInterval;
        }
    }

    private runAI(deltaTime: number) {
        switch (this.aiProfile) {
            case 'aggressive':
                this.moveInput = new Vec2(0, -1);
                break;
            case 'sniper':
                this.moveInput = new Vec2(0, 0);
                break;
            default:
                if (Math.random() < deltaTime * 0.5) {
                    this.moveInput = new Vec2(Math.sign(Math.random() - 0.5), Math.sign(Math.random() - 0.5));
                    if (this.moveInput.length() === 0) {
                        this.moveInput = new Vec2(0, -1);
                    }
                }
        }
    }

    protected onDestroyed(): void {
        this.node.destroy();
        GameEventBus.emit(GameEvent.EnemyDestroyed, this.node.uuid);
    }
}

