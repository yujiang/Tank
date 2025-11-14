import { _decorator, Component, Vec3, Node, Vec2, math } from 'cc';
import { TankStats } from '../core/GameTypes';

const { ccclass, property } = _decorator;

@ccclass('TankController')
export abstract class TankController extends Component {
    @property
    public maxHealth = 1;

    @property
    public moveSpeed = 100;

    @property
    public rotationSpeed = 120;

    protected currentHealth = 1;
    protected fireCooldown = 0;
    protected direction: Vec2 = new Vec2(0, 1);

    update(deltaTime: number) {
        this.fireCooldown = Math.max(0, this.fireCooldown - deltaTime);
    }

    protected applyStats(stats: TankStats) {
        this.moveSpeed = stats.speed;
        this.rotationSpeed = stats.rotationSpeed;
        this.maxHealth = stats.maxHealth;
        this.currentHealth = this.maxHealth;
    }

    protected translate(moveInput: Vec2, deltaTime: number) {
        if (moveInput.length() === 0) {
            return;
        }

        this.direction = moveInput.normalize();
        const move = new Vec3(this.direction.x, this.direction.y, 0)
            .multiplyScalar(this.moveSpeed * deltaTime);
        this.node.translate(move);
        this.rotateTowardsDirection(deltaTime);
    }

    protected rotateTowardsDirection(deltaTime: number) {
        const targetAngle = math.toDegree(Math.atan2(this.direction.y, this.direction.x));
        const currentAngle = this.node.eulerAngles.z;
        const delta = math.lerpAngle(currentAngle, targetAngle, deltaTime * this.rotationSpeed / 180);
        this.node.setRotationFromEuler(0, 0, delta);
    }

    takeDamage(amount: number) {
        this.currentHealth -= amount;
        if (this.currentHealth <= 0) {
            this.onDestroyed();
        }
    }

    protected abstract onDestroyed(): void;
}

