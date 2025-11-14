import { _decorator, Component, Vec2 } from 'cc';
import { InputSnapshot, WorldSnapshot } from '../core/GameTypes';

const { ccclass, property } = _decorator;

@ccclass('NetworkSyncSystem')
export class NetworkSyncSystem extends Component {
    @property
    enabledNetworking = false;

    private frame = 0;

    update() {
        if (!this.enabledNetworking) {
            return;
        }
        this.frame++;
        const input = this.captureInput();
        this.sendInput(input);
        const snapshot = this.receiveSnapshot();
        if (snapshot) {
            this.applySnapshot(snapshot);
        }
    }

    private captureInput(): InputSnapshot {
        return {
            frame: this.frame,
            move: new Vec2(),
            isFiring: false,
        };
    }

    private sendInput(_input: InputSnapshot) {
        // TODO: 发送到远端
    }

    private receiveSnapshot(): WorldSnapshot | null {
        // TODO: 接收远端同步
        return null;
    }

    private applySnapshot(_snapshot: WorldSnapshot) {
        // TODO: 状态回放
    }
}

