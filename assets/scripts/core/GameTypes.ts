import { Vec2, Vec3 } from 'cc';

export interface EnemyWaveSchema {
    id: string;
    spawnDelay: number;
    enemies: EnemySpawnSchema[];
}

export interface EnemySpawnSchema {
    prefab: string;
    spawnPoint: Vec2;
    aiProfile: EnemyAIProfile;
}

export interface EnemySpawnPointConfig {
    id: string;
    position: Vec2;
    interval: number;
    initialDelay?: number;
}

export interface LevelSchema {
    id: string;
    map: string;
    playerSpawns: Vec2[];
    enemySpawnPoints?: Vec2[];
    spawnInterval?: number;
    totalEnemyCount?: number;
    enemyWaves?: EnemyWaveSchema[];
    maxLives: number;
}

export interface TankStats {
    speed: number;
    rotationSpeed: number;
    fireInterval: number;
    bulletSpeed: number;
    maxHealth: number;
}

export interface TankStateSnapshot {
    id: string;
    position: Vec3;
    rotation: Vec3;
    hp: number;
}

export interface InputSnapshot {
    frame: number;
    move: Vec2;
    isFiring: boolean;
}

export type EnemyAIProfile = 'patrol' | 'aggressive' | 'sniper';

export interface WorldSnapshot {
    frame: number;
    tanks: TankStateSnapshot[];
}

