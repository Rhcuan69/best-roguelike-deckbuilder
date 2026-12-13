// Relics: passive treasures from elites, events and the shop. Each hooks
// one moment of the run; combat.js and run.js read the flags by id.

export const RELICS = [
  { id: 'brass-lantern', name: 'Brass Lantern', glyph: '☀', hue: 42,
    text: 'Start each combat with 1 extra Energy on turn 1.' },
  { id: 'tide-pearl', name: 'Tide Pearl', glyph: '●', hue: 195,
    text: 'Heal 4 HP after every combat.' },
  { id: 'iron-trowel', name: 'Iron Trowel', glyph: '†', hue: 20,
    text: 'Your first Attack each combat deals 6 extra damage.' },
  { id: 'seed-pouch', name: 'Seed Pouch', glyph: '❀', hue: 90,
    text: 'Draw 1 extra card on turn 1 of each combat.' },
  { id: 'glass-rose', name: 'Glass Rose', glyph: '✿', hue: 330,
    text: 'Start each combat with 8 Block.' },
  { id: 'copper-bell', name: 'Copper Bell', glyph: '♟', hue: 30,
    text: 'Gain 25% more gold from combats.' },
  { id: 'moon-moth', name: 'Moon Moth', glyph: '☾', hue: 260,
    text: 'Rest benches heal 10 extra HP.' },
  { id: 'ember-heart', name: 'Ember Heart', glyph: '♥', hue: 8,
    text: 'Gain 12 max HP and heal 12.' },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export function rollRelic(rng, owned) {
  const pool = RELICS.filter((r) => !owned.includes(r.id));
  return pool.length ? rng.pick(pool).id : null;
}
