/** EONTRACE v0.3 | simulation/ecology.js. See docs/ARCHITECTURE.md for state ownership. */


export const NATURE_RULES = Object.freeze({
    schema: 1, dawnMinute: 360, dayMinutes: 1440, season: 'winter',
    initialWoodMin: 26, initialWoodMax: 34, initialFiberMin: 14, initialFiberMax: 20,
    dailyWoodMin: 4, dailyWoodMax: 9, woodGroundCap: 48,
    grassGrowthMin: 3, grassGrowthMax: 5, historyLimit: 14, maxNodes: 256, maxDays: 3650,
    // Growth units per dawn; winter NEVER accumulates hidden growth credit.
    growthRate: Object.freeze({ winter: 0, spring: 1, summer: .8, autumn: .4 }),
    seasonLabels: Object.freeze({ winter: 'Mùa đông', spring: 'Mùa xuân', summer: 'Mùa hạ', autumn: 'Mùa thu' })
});

export const ResourceEcology = (() => {
    const R = NATURE_RULES;
    function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    function hash(seed, index, salt = 0) { let n = (seed ^ Math.imul(index + 1, 0x9e3779b1) ^ salt) >>> 0; n = Math.imul(n ^ (n >>> 16), 0x85ebca6b); n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35); return (n ^ (n >>> 16)) >>> 0; }
    const int = (r, min, max) => min + Math.floor(r() * (max - min + 1));
    const pulseAt = minute => Math.max(0, Math.floor((minute - R.dawnMinute + 1e-6) / R.dayMinutes));
    const nextDawn = world => (world.lastPulse + 1) * R.dayMinutes + R.dawnMinute;
    function shuffled(items, r) {
        const a = items.slice();
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(r() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }
    function selectInitial(items, count, r, nearCount) {
        // A small, spread-out supply around the starting valley keeps onboarding fair.
        const near = items.filter(n => Math.hypot(n.x - 10, n.z - 15) < 22);
        const chosen = shuffled(near, r).slice(0, Math.min(nearCount, count));
        const ids = new Set(chosen.map(n => n.id));
        for (const n of shuffled(items.filter(n => !ids.has(n.id)), r).slice(0, count - chosen.length))
            ids.add(n.id);
        return ids;
    }
    function create(seed, templates, minute, { legacyTaken = null } = {}) {
        const random = rng(hash(seed, 0, 0x14fa)), wood = templates.filter(n => n.resource === 'wood'), grass = templates.filter(n => n.resource === 'fiber');
        const chosenWood = selectInitial(wood, int(random, R.initialWoodMin, R.initialWoodMax), random, 12);
        const chosenGrass = selectInitial(grass, int(random, R.initialFiberMin, R.initialFiberMax), random, 9);
        const legacy = legacyTaken instanceof Set;
        const nodes = templates.filter(n => n.resource === 'fiber' || legacy || chosenWood.has(n.id)).map(n => {
            const active = legacy ? !legacyTaken.has(n.id) : (n.resource === 'wood' ? true : chosenGrass.has(n.id));
            return { id: n.id, resource: n.resource, x: n.x, z: n.z, active, bornPulse: 0, harvestedAt: legacy && !active ? minute : null,
                growth: 0, growthNeed: int(rng(hash(seed, n.id, 0xabc)), R.grassGrowthMin, R.grassGrowthMax), harvests: legacy && !active ? 1 : 0 };
        });
        return { schema: R.schema, seed: seed >>> 0, season: R.season, origin: legacy ? 'legacy' : 'fresh', lastPulse: pulseAt(minute),
            nextId: Math.max(...templates.map(n => n.id)) + 1, nodes, history: [],
            totals: { woodCollected: 0, fiberCollected: 0, woodBorn: 0, grassRegrown: 0 },
            initial: { wood: nodes.filter(n => n.active && n.resource === 'wood').length, fiber: nodes.filter(n => n.active && n.resource === 'fiber').length } };
    }
    function harvest(world, id, minute) {
        const n = world.nodes.find(n => n.id === id);
        if (!n || !n.active)
            return false;
        n.active = false;
        n.harvestedAt = minute;
        n.growth = 0;
        n.harvests++;
        n.growthNeed = int(rng(hash(world.seed, n.id, n.harvests)), R.grassGrowthMin, R.grassGrowthMax);
        world.totals[n.resource === 'wood' ? 'woodCollected' : 'fiberCollected']++;
        return true;
    }
    function advance(world, minute, trees, canSpawn = () => true) {
        const target = pulseAt(minute);
        if (target <= world.lastPulse)
            return [];
        if (target - world.lastPulse > R.maxDays)
            throw Error('Khoảng nhảy thời gian vượt giới hạn mô phỏng.');
        const events = [];
        for (let day = world.lastPulse + 1; day <= target; day++) {
            const r = rng(hash(world.seed, day, 0x62d3)), planned = int(r, R.dailyWoodMin, R.dailyWoodMax), at = day * R.dayMinutes + R.dawnMinute;
            const mature = world.nodes.filter(n => n.active && n.resource === 'wood').length;
            let remaining = Math.max(0, Math.min(planned, R.woodGroundCap - mature)), born = 0, grown = 0;
            // Collected branches are gone. Newly fallen branches get NEW IDs and locations.
            world.nodes = world.nodes.filter(n => n.resource === 'fiber' || n.active);
            for (const tree of shuffled(trees, r)) {
                if (remaining <= 0)
                    break;
                for (let k = 0; k < 10; k++) {
                    const angle = r() * Math.PI * 2, radius = 1.3 + r() * 3.2, x = tree.x + Math.cos(angle) * radius, z = tree.z + Math.sin(angle) * radius;
                    if (!canSpawn(x, z) || world.nodes.some(n => n.active && Math.hypot(n.x - x, n.z - z) < .8))
                        continue;
                    world.nodes.push({ id: world.nextId++, resource: 'wood', x, z, active: true, bornPulse: day, harvestedAt: null, growth: 0, growthNeed: 3, harvests: 0 });
                    born++;
                    remaining--;
                    break; // At most one new branch per tree per dawn.
                }
            }
            const rate = R.growthRate[world.season];
            for (const n of world.nodes) {
                if (n.resource !== 'fiber' || n.active || rate <= 0)
                    continue;
                // No instant spring reset: only a whole eligible growth day earns credit.
                if (n.harvestedAt !== null && at - n.harvestedAt < R.dayMinutes - 1e-6)
                    continue;
                n.growth = Math.min(n.growthNeed, n.growth + rate);
                if (n.growth + 1e-6 >= n.growthNeed) {
                    n.active = true;
                    n.growth = 0;
                    grown++;
                }
            }
            world.totals.woodBorn += born;
            world.totals.grassRegrown += grown;
            world.lastPulse = day;
            const event = { pulse: day, minute: at, season: world.season, planned, wood: born, grass: grown, capped: mature >= R.woodGroundCap };
            world.history.push(event);
            if (world.history.length > R.historyLimit)
                world.history.shift();
            events.push(event);
        }
        return events;
    }
    function serialize(world) { return JSON.parse(JSON.stringify(world)); }
    function validate(data, templates, minute, boundary) {
        const fail = () => { throw Error('Dữ liệu sinh thái không hợp lệ; bản lưu hiện tại chưa bị thay đổi.'); };
        const integer = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
        if (!data || data.schema !== R.schema || !integer(data.seed, 0, 4294967295) || data.season !== R.season ||
            !integer(data.lastPulse, 0, R.maxDays) || data.lastPulse !== pulseAt(minute) || !integer(data.nextId, 1, 1e9) ||
            !Array.isArray(data.nodes) || data.nodes.length > R.maxNodes || !['fresh', 'legacy'].includes(data.origin))
            fail();
        const grassTemplates = templates.filter(n => n.resource === 'fiber'), grassMap = new Map(grassTemplates.map(n => [n.id, n]));
        const ids = new Set();
        let grasses = 0;
        const nodes = data.nodes.map(n => {
            if (!n || !integer(n.id, 0, data.nextId - 1) || ids.has(n.id) || !['wood', 'fiber'].includes(n.resource) ||
                !Number.isFinite(n.x) || !Number.isFinite(n.z) || Math.hypot(n.x, n.z) > boundary + 1 || typeof n.active !== 'boolean' ||
                !integer(n.bornPulse, 0, data.lastPulse) || !integer(n.harvests, 0, 1e8) ||
                !(n.harvestedAt === null || (Number.isFinite(n.harvestedAt) && n.harvestedAt >= 0 && n.harvestedAt <= minute)) ||
                !Number.isFinite(n.growth) || n.growth < 0 || n.growth > R.grassGrowthMax || !integer(n.growthNeed, R.grassGrowthMin, R.grassGrowthMax))
                fail();
            ids.add(n.id);
            if (n.resource === 'fiber') {
                const t = grassMap.get(n.id);
                if (!t || Math.abs(t.x - n.x) > .0001 || Math.abs(t.z - n.z) > .0001)
                    fail();
                grasses++;
            }
            else if (grassMap.has(n.id))
                fail();
            return { id: n.id, resource: n.resource, x: n.x, z: n.z, active: n.active, bornPulse: n.bornPulse, harvestedAt: n.harvestedAt, growth: n.growth, growthNeed: n.growthNeed, harvests: n.harvests };
        });
        if (grasses !== grassTemplates.length)
            fail();
        if (data.origin === 'fresh' && nodes.filter(n => n.active && n.resource === 'wood').length > R.woodGroundCap)
            fail();
        const totals = {}, initial = {};
        for (const key of ['woodCollected', 'fiberCollected', 'woodBorn', 'grassRegrown']) {
            if (!integer(data.totals?.[key], 0, 1e9))
                fail();
            totals[key] = data.totals[key];
        }
        for (const key of ['wood', 'fiber']) {
            if (!integer(data.initial?.[key], 0, R.maxNodes))
                fail();
            initial[key] = data.initial[key];
        }
        if (!Array.isArray(data.history) || data.history.length > R.historyLimit)
            fail();
        const history = [];
        let previous = -1;
        for (const h of data.history) {
            if (!h || !integer(h.pulse, 1, data.lastPulse) || h.pulse <= previous || h.minute !== h.pulse * R.dayMinutes + R.dawnMinute || h.season !== R.season ||
                !integer(h.planned, R.dailyWoodMin, R.dailyWoodMax) || !integer(h.wood, 0, h.planned) || !integer(h.grass, 0, grassTemplates.length) || typeof h.capped !== 'boolean')
                fail();
            previous = h.pulse;
            history.push({ pulse: h.pulse, minute: h.minute, season: h.season, planned: h.planned, wood: h.wood, grass: h.grass, capped: h.capped });
        }
        return { schema: R.schema, seed: data.seed, season: data.season, origin: data.origin, lastPulse: data.lastPulse, nextId: data.nextId, nodes, history, totals, initial };
    }
    return Object.freeze({ rng, hash, pulseAt, nextDawn, create, harvest, advance, serialize, validate });
})();


