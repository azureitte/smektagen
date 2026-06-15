import { RandGenerator } from "./RandGenerator.js";
import { GameModifier, GameObject, GameObjectEnemy, GameObjectPlatform, GameObjectPowerup, GameObjectType, PlatformType, PowerupType } from "./types.js";
import { chanceOneInRandi, randiForPlatform, randintFromRandi } from "./util.js";

export class SmektaGenerator {

    nextPlatformSpawn = {
        x: 0, y: -100,
    }
    nextObjectId = 0;

    seed: number;
    gameMods: GameModifier[];
    elapsedTime = 0;

    addObjectListeners: Set<(object: GameObject) => void> = new Set();
    syncListeners: Set<() => void> = new Set();

    onAddObject = (callback: (object: GameObject) => void) => {
        this.addObjectListeners.add(callback);
    }
    onSync = (callback: () => void) => {
        this.syncListeners.add(callback);
    }

    offAddObject = (callback: (object: GameObject) => void) => {
        this.addObjectListeners.delete(callback);
    }
    offSync = (callback: () => void) => {
        this.syncListeners.delete(callback);
    }

    clearEvents = () => {
        this.addObjectListeners.clear();
        this.syncListeners.clear();
    }

    private emitAddObject = (object: GameObject) => {
        this.addObjectListeners.forEach(callback => callback(object));
    }
    private emitSync = () => {
        this.syncListeners.forEach(callback => callback());
    }

    private platformPosRand = new RandGenerator(67, true);

    constructor (seed: number, gameMods: GameModifier[]) {
        this.seed = seed;
        this.platformPosRand.setSeed(seed);
        this.gameMods = gameMods;
    }

    reset (seed?: number, gameMods?: GameModifier[]) {
        this.nextPlatformSpawn = {
            x: 0, y: -100,
        };
        this.nextObjectId = 0;
        this.seed = seed ?? this.seed;
        this.platformPosRand.setSeed(this.seed);
        this.gameMods = gameMods ?? this.gameMods;
        this.elapsedTime = 0;
        this.platformPosRand.reset();
    }

    setSeed (seed: number) {
        this.seed = seed;
        this.platformPosRand.setSeed(seed);
    }

    setElapsedTime (elapsedTime: number) {
        this.elapsedTime = elapsedTime;
    }

    setGameMods (gameMods: GameModifier[]) {
        this.gameMods = gameMods;
    }

    spawnChunk (height: number = 500) {
        let targetY = this.nextPlatformSpawn.y + height;
        while (this.nextPlatformSpawn.y < targetY) {
            this.spawnPlatform();
        }
    }

    private spawnPlatform () {
        const newPlatform: GameObjectPlatform = {
            type: GameObjectType.PLATFORM,
            subtype: PlatformType.NORMAL,
            id: this.nextObjectId++,
            x: this.nextPlatformSpawn.x,
            y: this.nextPlatformSpawn.y,
            isMoving: false,
            withEnemy: false,
            withPowerup: false,
        };

        const randi = (z: number) => randiForPlatform(this.seed, newPlatform.x, newPlatform.y, z);

        if (chanceOneInRandi(5, randi(2025487111)))
            newPlatform.withPowerup = true;
        else if (chanceOneInRandi(this.getEnemySpawnProbability(), randi(234990769)) && (!this.gameMods.includes('lava') || this.gameMods.includes('suddenDeath')))
            newPlatform.withEnemy = true;
        else if (chanceOneInRandi(20, randi(858459404)) && !this.gameMods.includes('noMistakes'))
            newPlatform.isMoving = true;

        if (this.gameMods.includes('noMistakes')) {
            if (chanceOneInRandi(20, randi(1))) 
                newPlatform.subtype = PlatformType.BOOST;
            else
                newPlatform.subtype = PlatformType.COLLAPSIBLE;
        } else if (!this.gameMods.includes('lava')) {
                 if (chanceOneInRandi(20, randi(-29872495))) newPlatform.subtype = PlatformType.BOOST;
            else if (chanceOneInRandi(20, randi(-1170166814))) newPlatform.subtype = PlatformType.COLLAPSIBLE;
        } else {
                 if (chanceOneInRandi(20, randi(-1256871179))) newPlatform.subtype = PlatformType.BOOST;
            else if (chanceOneInRandi(20, randi(23958539))) newPlatform.subtype = PlatformType.COLLAPSIBLE;
        }

        this.emitAddObject(newPlatform);

        if (newPlatform.withEnemy) {
            const newEnemy: GameObjectEnemy = {
                type: GameObjectType.ENEMY,
                subtype: randintFromRandi(1, 10, randi(-383585591)),
                id: this.nextObjectId++,
                x: newPlatform.x,
                y: newPlatform.y,
            }
            this.emitAddObject(newEnemy);
        } else if (newPlatform.withPowerup) {
            const newPowerup: GameObjectPowerup = {
                type: GameObjectType.POWERUP,
                subtype: PowerupType.COIN,
                id: this.nextObjectId++,
                x: newPlatform.x,
                y: newPlatform.y,
            }
                if (!this.gameMods.includes('lava')) {
                    if (chanceOneInRandi(16, randi(534657008))) newPowerup.subtype = PowerupType.SHIELD;
                    else if (chanceOneInRandi(32, randi(-861674413))) newPowerup.subtype = PowerupType.SMEKTA;
                    else if (chanceOneInRandi(20, randi(-1743799787))) newPowerup.subtype = PowerupType.JUMPER;
                } else {
                    if (newPlatform.y < 25000) {
                        if (chanceOneInRandi(32, randi(1522162465))) newPowerup.subtype = PowerupType.SMEKTA;
                        else if (chanceOneInRandi(20, randi(2042873692))) newPowerup.subtype = PowerupType.JUMPER;
                    } else {
                        if (chanceOneInRandi(20, randi(257589890))) newPowerup.subtype = PowerupType.SHIELD;
                        else if (chanceOneInRandi(24, randi(257589890))) newPowerup.subtype = PowerupType.SMEKTA;
                        else if (chanceOneInRandi(16, randi(608425951))) newPowerup.subtype = PowerupType.JUMPER;
                    }
                }
                 

            this.emitAddObject(newPowerup);
        }

        this.emitSync();

        this.nextPlatformSpawn.y += this.platformPosRand.nextInt(10, 180);
        this.nextPlatformSpawn.x = this.platformPosRand.nextInt(-200, 200);
    }

    private getEnemySpawnProbability () {
        if (this.gameMods.includes('lava'))
            return 10;

        if (this.gameMods.includes('suddenDeath')) {
            return Math.max(1, 10 - Math.floor(this.elapsedTime / 10));
        } else {
            return Math.max(3, 10 - Math.floor(this.elapsedTime / 10));
        }
    }

}