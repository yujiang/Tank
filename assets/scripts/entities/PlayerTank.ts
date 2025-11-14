import { _decorator, input, Input, EventKeyboard, KeyCode, Vec2 } from 'cc';
import { TankController } from './TankController';
import { GameConfig } from '../core/GameConfig';
import { BulletSystem } from '../systems/BulletSystem';
import { GameEvent, GameEventBus } from '../core/GameEvents';

const { ccclass } = _decorator;

@ccclass('PlayerTank')
export class PlayerTank extends TankController {
    public playerIndex = 0;

    private moveInput: Vec2 = new Vec2();
    private firePressed = false;
    private bulletSystem: BulletSystem | null = null;

    onEnable() {
        input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);
        input.on(Input.EventType.KEY_UP, this.onKeyUp, this);
        this.bulletSystem = this.getComponent(BulletSystem) ?? this.node.addComponent(BulletSystem);
    }

    onDisable() {
        input.off(Input.EventType.KEY_DOWN, this.onKeyDown, this);
        input.off(Input.EventType.KEY_UP, this.onKeyUp, this);
    }

    initFromConfig() {
        this.applyStats(GameConfig.PLAYER_STATS);
    }

    update(deltaTime: number) {
        super.update(deltaTime);
        this.translate(this.moveInput, deltaTime);
        if (this.firePressed) {
            this.tryFire();
        }
    }

    private tryFire() {
        if (this.fireCooldown > 0 || !this.bulletSystem) {
            return;
        }
        this.bulletSystem.fire(this.direction, this.node.position);
        this.fireCooldown = GameConfig.PLAYER_STATS.fireInterval;
    }

    private onKeyDown(event: EventKeyboard) {
        switch (event.keyCode) {
            case KeyCode.KEY_W:
            case KeyCode.ARROW_UP:
                this.moveInput.y = 1;
                break;
            case KeyCode.KEY_S:
            case KeyCode.ARROW_DOWN:
                this.moveInput.y = -1;
                break;
            case KeyCode.KEY_A:
            case KeyCode.ARROW_LEFT:
                this.moveInput.x = -1;
                break;
            case KeyCode.KEY_D:
            case KeyCode.ARROW_RIGHT:
                this.moveInput.x = 1;
                break;
            case KeyCode.SPACE:
                this.firePressed = true;
                break;
        }
        this.moveInput.normalize();
    }

    private onKeyUp(event: EventKeyboard) {
        switch (event.keyCode) {
            case KeyCode.KEY_W:
            case KeyCode.ARROW_UP:
            case KeyCode.KEY_S:
            case KeyCode.ARROW_DOWN:
                this.moveInput.y = 0;
                break;
            case KeyCode.KEY_A:
            case KeyCode.ARROW_LEFT:
            case KeyCode.KEY_D:
            case KeyCode.ARROW_RIGHT:
                this.moveInput.x = 0;
                break;
            case KeyCode.SPACE:
                this.firePressed = false;
                break;
        }
    }

    protected onDestroyed(): void {
        this.node.destroy();
        GameEventBus.emit(GameEvent.PlayerDestroyed, this.playerIndex);
    }
}

