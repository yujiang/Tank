import { Prefab, Node } from 'cc';
import { EnemyAIProfile } from '../core/GameTypes';
import { PlayerTank } from '../entities/PlayerTank';
import { EnemyTank } from '../entities/EnemyTank';

export class EntityFactory {
    bindPlayerTank(node: Node, playerIndex: number): PlayerTank | null {
        let controller = node.getComponent(PlayerTank);
        if (!controller) {
            controller = node.addComponent(PlayerTank);
        }
        controller.playerIndex = playerIndex;
        controller.initFromConfig();
        return controller;
    }

    bindEnemyTank(node: Node, aiProfile: EnemyAIProfile): EnemyTank | null {
        let controller = node.getComponent(EnemyTank);
        if (!controller) {
            controller = node.addComponent(EnemyTank);
        }
        controller.aiProfile = aiProfile;
        controller.initFromConfig();
        return controller;
    }

    getEnemyPrefab(prefabName: string, prefabs: Prefab[]): Prefab | null {
        return prefabs.find((prefab) => prefab.data?.name === prefabName) ?? null;
    }
}

