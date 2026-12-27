// Imported first: all randomness (rain, stars, everything) starts from one fixed seed.
import { random } from "../game/map/srinagar";

export const SEED = 20261227;
Math.random = random(SEED);
