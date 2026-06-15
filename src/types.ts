export type GameModifier =
    | 'lava'
    | 'noMistakes'
    | 'suddenDeath'
    | 'steal'
    | 'deathLink';

export type GameState = {
    gameMods: GameModifier[],
    objects: GameObject[],
    seed: number,
    useSeed: boolean,
}

export type GameObject = 
    | GameObjectPlatform
    | GameObjectPowerup
    | GameObjectEnemy;
export enum GameObjectType {
    PLATFORM = 0,
    POWERUP = 1,
    ENEMY = 2,
}

export type GameObjectPlatform = {
    type: GameObjectType.PLATFORM,
    subtype: PlatformType,
    id: number,

    x: number,
    y: number,

    isMoving: boolean,
    withEnemy: boolean,
    withPowerup: boolean,
}
export enum PlatformType {
    NORMAL = 0,
    BOOST = 1,
    COLLAPSIBLE = 2,
}

export type GameObjectPowerup = {
    type: GameObjectType.POWERUP,
    subtype: PowerupType,
    id: number,

    x: number,
    y: number,
}
export enum PowerupType {
    COIN = 0,
    SHIELD = 1,
    SMEKTA = 2,
    JUMPER = 3,
}

export type GameObjectEnemy = {
    type: GameObjectType.ENEMY,
    subtype: number,
    id: number,
    x: number,
    y: number,
}