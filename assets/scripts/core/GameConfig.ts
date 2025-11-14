import { Vec2 } from 'cc';
import { LevelSchema, TankStats } from './GameTypes';

export class GameConfig {
    public static readonly TILE_SIZE = 32;
    public static readonly MAX_ENEMIES_ON_FIELD = 6;

    public static readonly PLAYER_STATS: TankStats = {
        speed: 160,
        rotationSpeed: 180,
        fireInterval: 0.4,
        bulletSpeed: 320,
        maxHealth: 3,
    };

    public static readonly ENEMY_STATS: Record<string, TankStats> = {
        grunt: { speed: 120, rotationSpeed: 140, fireInterval: 0.9, bulletSpeed: 240, maxHealth: 1 },
        heavy: { speed: 80, rotationSpeed: 90, fireInterval: 1.3, bulletSpeed: 260, maxHealth: 3 },
        fast: { speed: 200, rotationSpeed: 220, fireInterval: 0.6, bulletSpeed: 260, maxHealth: 1 },
    };

    public static defaultLevel(): LevelSchema {
        return {
            id: 'level-1',
            map: 'Level01',
            maxLives: 3,
            playerSpawns: [new Vec2(-200, -200)],
            enemySpawnPoints: [new Vec2(200, 200), new Vec2(0, 200), new Vec2(-200, 200)],
            spawnInterval: 10,
            totalEnemyCount: 12,
        };
    }
}

