import { resources, JsonAsset } from 'cc';
import { LevelSchema } from '../core/GameTypes';
import { GameConfig } from '../core/GameConfig';

export class LevelRepository {
    private cache: Map<string, LevelSchema> = new Map();

    async load(id: string): Promise<LevelSchema> {
        if (this.cache.has(id)) {
            return this.cache.get(id)!;
        }

        try {
            const asset = await resources.loadAsync(`levels/${id}`, JsonAsset) as JsonAsset;
            const schema = asset.json as LevelSchema;
            this.cache.set(id, schema);
            return schema;
        } catch (err) {
            console.warn(`[LevelRepository] fallback to default level for ${id}:`, err);
            const schema = GameConfig.defaultLevel();
            this.cache.set(id, schema);
            return schema;
        }
    }
}

