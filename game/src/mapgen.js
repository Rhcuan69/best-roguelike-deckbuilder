// The conservatory map: 8 floors of branching rooms under a glass dome,
// ending at Mother Root. Each floor holds 2–4 rooms; edges link a room to
// the rooms above it within reach, so every path is a choice of risks.

export const FLOORS = 8;

const KIND_ICON = {
  battle: '⚔', elite: '♛', rest: '❧', event: '✦', shop: '◉', boss: '♟', start: '☀',
};
export const kindIcon = (kind) => KIND_ICON[kind] ?? '?';
export const kindName = (kind) => ({
  battle: 'Overgrown Hall', elite: 'Elite Guardian', rest: 'Potting Bench',
  event: 'Strange Shrine', shop: 'Keeper’s Stall', boss: 'Mother Root', start: 'The Door',
}[kind] ?? kind);

function rollKind(rng, floor) {
  if (floor === 1) return 'battle';
  const roll = rng.next();
  if (floor >= 3 && roll < 0.16) return 'elite';
  if (roll < 0.30) return 'rest';
  if (roll < 0.46) return 'event';
  if (roll < 0.56) return 'shop';
  return 'battle';
}

export function generateMap(rng) {
  const floors = [];
  for (let floor = 0; floor < FLOORS; floor++) {
    const count = floor === FLOORS - 1 ? 1 : rng.int(2, 4);
    const rooms = [];
    for (let i = 0; i < count; i++) {
      rooms.push({
        id: `f${floor}r${i}`,
        floor,
        slot: count === 1 ? 0.5 : i / (count - 1),
        kind: floor === FLOORS - 1 ? 'boss' : rollKind(rng, floor + 1),
        next: [],
        done: false,
      });
    }
    floors.push(rooms);
  }
  // Guarantee one bench before the boss and one elite worth hunting.
  floors[FLOORS - 2][0].kind = 'rest';
  const mid = floors[4];
  if (!floors.flat().some((r) => r.kind === 'elite')) mid[mid.length - 1].kind = 'elite';

  for (let floor = 0; floor < FLOORS - 1; floor++) {
    const here = floors[floor];
    const above = floors[floor + 1];
    for (const room of here) {
      const reachable = above.filter((a) => Math.abs(a.slot - room.slot) <= 0.55);
      const links = reachable.length ? reachable : [above[0]];
      room.next = rng.sample(links, Math.min(links.length, rng.int(1, 2))).map((a) => a.id);
    }
    // No orphan rooms: every room above must be reachable from below.
    for (const a of above) {
      if (!here.some((r) => r.next.includes(a.id))) {
        const nearest = [...here].sort((x, y) => Math.abs(x.slot - a.slot) - Math.abs(y.slot - a.slot))[0];
        nearest.next.push(a.id);
      }
    }
  }
  return floors;
}

export function roomById(map, id) {
  for (const floor of map) for (const room of floor) if (room.id === id) return room;
  return null;
}
