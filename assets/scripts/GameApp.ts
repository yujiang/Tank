import { _decorator, Component } from 'cc';
import { LevelManager } from './managers/LevelManager';
import { NetworkSyncSystem } from './systems/NetworkSyncSystem';

const { ccclass, property } = _decorator;

@ccclass('GameApp')
export class GameApp extends Component {
    @property(LevelManager)
    levelManager: LevelManager | null = null;

    @property(NetworkSyncSystem)
    networkSync: NetworkSyncSystem | null = null;

    @property
    initialLevelId = 'level-1';

    async start() {
        if (!this.levelManager) {
            this.levelManager = this.node.addComponent(LevelManager);
        }
        await this.levelManager.loadLevel(this.initialLevelId);
        this.networkSync?.enabledNetworking && console.log('[GameApp] 网络模式已开启');
    }
}

