import { EventTarget } from 'cc';

export enum GameEvent {
    PlayerDestroyed = 'player-destroyed',
    EnemyDestroyed = 'enemy-destroyed',
    BaseDestroyed = 'base-destroyed',
}

export const GameEventBus = new EventTarget();


