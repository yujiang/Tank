import { _decorator, Component } from 'cc';
import { GameEvent, GameEventBus } from '../core/GameEvents';

const { ccclass, property } = _decorator;

@ccclass('BaseFortress')
export class BaseFortress extends Component {
    @property
    maxHealth = 3;

    private currentHealth = 3;

    onLoad() {
        this.currentHealth = this.maxHealth;
    }

    takeDamage(amount = 1) {
        this.currentHealth -= amount;
        if (this.currentHealth <= 0) {
            this.triggerBaseDestroyed();
        }
    }

    private triggerBaseDestroyed() {
        GameEventBus.emit(GameEvent.BaseDestroyed);
        this.node.destroy();
    }
}


