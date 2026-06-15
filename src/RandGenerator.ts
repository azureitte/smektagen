import { chanceOneIn, chanceOneInFromSeed, randint, randintFromSeed, seedGenerator } from "./util.js";

export class RandGenerator {

    private seed: number;
    private usesSeeds: boolean = false;
    private generator: Generator<number>;

    constructor (seed: number, usesSeeds: boolean = false) {
        this.seed = seed;
        this.usesSeeds = usesSeeds;
        this.generator = seedGenerator(seed);
    }

    nextInt (min: number, max: number) {
        if (this.usesSeeds) {
            return randintFromSeed(this.generator, min, max);
        } else {
            return randint(min, max);
        }
    }

    nextChance (chance: number) {
        if (this.usesSeeds) {
            return chanceOneInFromSeed(this.generator, chance);
        } else {
            return chanceOneIn(chance);
        }
    }

    reset () {
        this.generator = seedGenerator(this.seed);
    }

    setSeed (seed: number) {
        this.seed = seed;
        this.usesSeeds = true;
    }

    setNoSeed () {
        this.usesSeeds = false;
    }

}