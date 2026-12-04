/** EONTRACE v0.3 | gameplay/rules.js. See docs/ARCHITECTURE.md for state ownership. */
import { WOOD_RULES } from '../simulation/materials.js';

export const RULES = Object.freeze({ minutesPerSecond: .8, startMinute: 930, capacity: WOOD_RULES.capacity, torchLife: 180,
    maxShelters: 6, maxMarkers: 16, stages: WOOD_RULES.shelter });


