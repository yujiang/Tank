import { _decorator, Component, Node, Prefab, instantiate, Vec3, Vec2 } from 'cc';
import { CollisionSystem } from './CollisionSystem';

const { ccclass, property } = _decorator;

@ccclass('BulletSystem')
export class BulletSystem extends Component {
    @property(Prefab)
    bulletPrefab: Prefab | null = null;

    @property
    bulletSpeed = 320;

    @property(Node)
    bulletRoot: Node | null = null;

    private collisionSystem: CollisionSystem | null = null;

    onLoad() {
        this.collisionSystem = this.getComponent(CollisionSystem) ?? this.node.addComponent(CollisionSystem);
    }

    fire(direction: Vec2, origin: Readonly<Vec3>) {
        if (!this.bulletPrefab) {
            console.warn('[BulletSystem] bullet prefab missing');
            return;
        }
        const root = this.bulletRoot ?? this.node.scene?.getChildByName('Bullets') ?? this.node;
        const bullet = instantiate(this.bulletPrefab);
        bullet.setPosition(origin);
        root.addChild(bullet);
        const script = bullet.getComponent(BulletBehaviour) ?? bullet.addComponent(BulletBehaviour);
        script.initialize(direction, this.bulletSpeed, this.collisionSystem);
    }
}

@ccclass('BulletBehaviour')
class BulletBehaviour extends Component {
    private direction: Vec2 = new Vec2(0, 1);
    private speed = 0;
    private collisionSystem: CollisionSystem | null = null;

    initialize(direction: Vec2, speed: number, collisionSystem: CollisionSystem | null) {
        this.direction = direction.normalize();
        this.speed = speed;
        this.collisionSystem = collisionSystem;
    }

    update(deltaTime: number) {
        const move = new Vec3(this.direction.x, this.direction.y, 0).multiplyScalar(this.speed * deltaTime);
        this.node.translate(move);
        if (this.collisionSystem?.handleBulletCollision(this.node)) {
            this.node.destroy();
        }
    }
}

