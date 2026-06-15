export const randint = (min: number, max: number) => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

export const chanceOneIn = (chance: number) => {
    return Math.random() <= 1 / chance;
}

export const mod = (n: number, m: number) => ((n % m) + m) % m;

export function* seedGenerator (initialSeed: number) {
    let seed = initialSeed | 0;

    while (true) {
        yield seed;
        seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    }
}

export function randintFromSeed (generator: Generator<number>, min: number, max: number) {
    let n = generator.next().value;
    n = mod(n, (max - min + 1)) + min;
    return n;
}

export function chanceOneInFromSeed (generator: Generator<number>, chance: number) {
    let n = generator.next().value;
    n = mod(n, chance);
    return n == 0;
}

export function chanceOneInRandi(chance: number, num: number) {
    return mod(num, chance) == 0;
}

export function randintFromRandi(min: number, max: number, num: number) {
    return mod(num, (max - min + 1)) + min;
}

export function randiForPlatform (seed: number, x: number, y: number, z: number) {
    let h = BigInt(seed ?? 0);

    h ^= BigInt(x) * 0x9E3779B1n;
    h ^= BigInt(y) * 0x85EBCA77n;
    h ^= BigInt(z) * 0xC2B2AE3Dn;

    h ^= h >> 16n;
    h *= 0x85EBCA6Bn;
    h ^= h >> 13n;
    h *= 0xC2B2AE35n;
    h ^= h >> 16n;

    return Number(h & 0xFFFFFFFFn) - 2147483648;
}

export function randomInt32() {
    return Math.floor(Math.random() * 0x100000000) | 0;
}