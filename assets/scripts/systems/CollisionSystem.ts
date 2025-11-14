import { _decorator, Component, Node, Collider2D, Contact2DType, IPhysics2DContact } from 'cc';

const { ccclass } = _decorator;

@ccclass('CollisionSystem')
export class CollisionSystem extends Component {
    onEnable() {
        const collider = this.getComponent(Collider2D);
        if (collider) {
            collider.on(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
        }
    }

    onDisable() {
        const collider = this.getComponent(Collider2D);
        if (collider) {
            collider.off(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
        }
    }

    handleBulletCollision(_bulletNode: Node): boolean {
        // TODO: 自定义碰撞检测
        return false;
    }

    private onBeginContact(selfCollider: Collider2D, otherCollider: Collider2D, _contact: IPhysics2DContact | null) {
        selfCollider.node.emit('hit', otherCollider.node);
    }
}

