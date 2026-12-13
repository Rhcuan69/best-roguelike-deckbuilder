// The card pool of The Drowned Conservatory. Every card is data: cost,
// type, target and an effect bag the combat engine interprets. `up` is the
// upgraded printing a rest bench (or a lucky event) can give it.
//
// Effect keys: dmg, hits, block, draw, energy, rot (poison), exposed
// (vulnerable), wilt (weak), bloom (strength), rooted (dexterity), heal,
// thorns, regen, exhaust (the card leaves the fight), retain (stays in hand).

const C = (id, name, cost, type, rarity, target, glyph, hue, text, fx, up) =>
  ({ id, name, cost, type, rarity, target, glyph, hue, text, fx, up });

export const CARDS = [
  // --- the starting deck -------------------------------------------------
  C('thorn-jab', 'Thorn Jab', 1, 'attack', 'starter', 'enemy', '✦', 96,
    'Deal 6 damage.', { dmg: 6 },
    { text: 'Deal 9 damage.', fx: { dmg: 9 } }),
  C('bark-skin', 'Bark Skin', 1, 'skill', 'starter', 'self', '❧', 130,
    'Gain 5 Block.', { block: 5 },
    { text: 'Gain 8 Block.', fx: { block: 8 } }),
  C('lantern-flare', 'Lantern Flare', 1, 'attack', 'starter', 'all', '☀', 42,
    'Deal 4 damage to ALL enemies.', { dmg: 4 },
    { text: 'Deal 6 damage to ALL enemies.', fx: { dmg: 6 } }),

  // --- commons -----------------------------------------------------------
  C('pruning-shears', 'Pruning Shears', 1, 'attack', 'common', 'enemy', '✂', 110,
    'Deal 8 damage.', { dmg: 8 },
    { text: 'Deal 11 damage.', fx: { dmg: 11 } }),
  C('double-prune', 'Double Prune', 1, 'attack', 'common', 'enemy', '✂', 100,
    'Deal 4 damage twice.', { dmg: 4, hits: 2 },
    { text: 'Deal 6 damage twice.', fx: { dmg: 6, hits: 2 } }),
  C('glass-shard', 'Glass Shard', 0, 'attack', 'common', 'enemy', '◆', 190,
    'Deal 3 damage. Draw 1 card.', { dmg: 3, draw: 1 },
    { text: 'Deal 5 damage. Draw 1 card.', fx: { dmg: 5, draw: 1 } }),
  C('moss-wrap', 'Moss Wrap', 1, 'skill', 'common', 'self', '♣', 140,
    'Gain 7 Block.', { block: 7 },
    { text: 'Gain 10 Block.', fx: { block: 10 } }),
  C('root-wall', 'Root Wall', 2, 'skill', 'common', 'self', '♜', 120,
    'Gain 13 Block.', { block: 13 },
    { text: 'Gain 17 Block.', fx: { block: 17 } }),
  C('pollen-cloud', 'Pollen Cloud', 1, 'skill', 'common', 'all', '✿', 320,
    'Apply 1 Wilt to ALL enemies.', { wilt: 1 },
    { text: 'Apply 2 Wilt to ALL enemies.', fx: { wilt: 2 } }),
  C('sap-dart', 'Sap Dart', 1, 'attack', 'common', 'enemy', '➶', 80,
    'Deal 5 damage. Apply 2 Rot.', { dmg: 5, rot: 2 },
    { text: 'Deal 7 damage. Apply 3 Rot.', fx: { dmg: 7, rot: 3 } }),
  C('deep-breath', 'Deep Breath', 0, 'skill', 'common', 'self', '≈', 200,
    'Gain 1 Energy. Exhaust.', { energy: 1, exhaust: true },
    { text: 'Gain 2 Energy. Exhaust.', fx: { energy: 2, exhaust: true } }),
  C('seed-vault', 'Seed Vault', 1, 'skill', 'common', 'self', '❀', 60,
    'Draw 2 cards.', { draw: 2 },
    { text: 'Draw 3 cards.', fx: { draw: 3 } }),
  C('iron-fern', 'Iron Fern', 1, 'skill', 'common', 'self', '♠', 150,
    'Gain 5 Block and 3 Thorns.', { block: 5, thorns: 3 },
    { text: 'Gain 8 Block and 4 Thorns.', fx: { block: 8, thorns: 4 } }),

  // --- uncommons ---------------------------------------------------------
  C('canopy-crash', 'Canopy Crash', 2, 'attack', 'uncommon', 'all', '♣', 105,
    'Deal 9 damage to ALL enemies.', { dmg: 9 },
    { text: 'Deal 12 damage to ALL enemies.', fx: { dmg: 12 } }),
  C('venom-bloom', 'Venom Bloom', 1, 'skill', 'uncommon', 'enemy', '✿', 275,
    'Apply 4 Rot.', { rot: 4 },
    { text: 'Apply 6 Rot.', fx: { rot: 6 } }),
  C('sun-lance', 'Sun Lance', 2, 'attack', 'uncommon', 'enemy', '☀', 45,
    'Deal 16 damage. Apply 1 Exposed.', { dmg: 16, exposed: 1 },
    { text: 'Deal 21 damage. Apply 2 Exposed.', fx: { dmg: 21, exposed: 2 } }),
  C('photosynthesis', 'Photosynthesis', 1, 'power', 'uncommon', 'self', '☀', 90,
    'At the start of your turn, gain 2 Block.', { power: 'photo', powerN: 2 },
    { text: 'At the start of your turn, gain 3 Block.', fx: { power: 'photo', powerN: 3 } }),
  C('thorn-crown', 'Thorn Crown', 1, 'power', 'uncommon', 'self', '♛', 115,
    'Gain 4 Thorns.', { thorns: 4 },
    { text: 'Gain 6 Thorns.', fx: { thorns: 6 } }),
  C('second-spring', 'Second Spring', 1, 'skill', 'uncommon', 'self', '❀', 160,
    'Heal 6 HP. Exhaust.', { heal: 6, exhaust: true },
    { text: 'Heal 10 HP. Exhaust.', fx: { heal: 10, exhaust: true } }),
  C('mirror-mist', 'Mirror Mist', 1, 'skill', 'uncommon', 'self', '☁', 210,
    'Gain 6 Block. Draw 1 card. Retain.', { block: 6, draw: 1, retain: true },
    { text: 'Gain 9 Block. Draw 1 card. Retain.', fx: { block: 9, draw: 1, retain: true } }),
  C('grafting-knife', 'Grafting Knife', 1, 'attack', 'uncommon', 'enemy', '†', 20,
    'Deal 7 damage. Heal 3 HP.', { dmg: 7, heal: 3 },
    { text: 'Deal 10 damage. Heal 4 HP.', fx: { dmg: 10, heal: 4 } }),
  C('overgrowth', 'Overgrowth', 2, 'power', 'uncommon', 'self', '♣', 135,
    'Gain 2 Bloom (attacks deal +2).', { bloom: 2 },
    { cost: 1, text: 'Gain 2 Bloom (attacks deal +2).', fx: { bloom: 2 } }),

  // --- rares -------------------------------------------------------------
  C('leviathan-bell', 'Leviathan Bell', 3, 'attack', 'rare', 'all', '♟', 230,
    'Deal 14 damage to ALL enemies. Apply 2 Exposed to ALL.', { dmg: 14, exposed: 2 },
    { text: 'Deal 18 damage to ALL enemies. Apply 2 Exposed to ALL.', fx: { dmg: 18, exposed: 2 } }),
  C('heartwood', 'Heartwood', 2, 'power', 'rare', 'self', '♥', 350,
    'Regenerate 3 HP at the start of your turn.', { power: 'regen', powerN: 3 },
    { text: 'Regenerate 5 HP at the start of your turn.', fx: { power: 'regen', powerN: 5 } }),
  C('solar-flare', 'Solar Flare', 2, 'attack', 'rare', 'enemy', '☀', 35,
    'Deal 24 damage.', { dmg: 24 },
    { text: 'Deal 32 damage.', fx: { dmg: 32 } }),
  C('eternal-spring', 'Eternal Spring', 1, 'power', 'rare', 'self', '≈', 185,
    'Draw 1 extra card each turn.', { power: 'draw', powerN: 1 },
    { cost: 0, text: 'Draw 1 extra card each turn.', fx: { power: 'draw', powerN: 1 } }),
  C('ancient-roots', 'Ancient Roots', 1, 'power', 'rare', 'self', '♜', 125,
    'Gain 2 Rooted (Block cards give +2).', { rooted: 2 },
    { text: 'Gain 3 Rooted (Block cards give +3).', fx: { rooted: 3 } }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export function startingDeck() {
  return [
    ...Array(5).fill('thorn-jab'),
    ...Array(4).fill('bark-skin'),
    'lantern-flare',
  ].map((id) => ({ id, upgraded: false }));
}

// One reward offer: three distinct cards, rarity weighted by floor depth.
export function rollCardRewards(rng, floor) {
  const pool = CARDS.filter((c) => c.rarity !== 'starter');
  const rareChance = 0.04 + floor * 0.012;
  const picked = [];
  while (picked.length < 3) {
    const roll = rng.next();
    const want = roll < rareChance ? 'rare' : roll < 0.38 ? 'uncommon' : 'common';
    const card = rng.pick(pool.filter((c) => c.rarity === want));
    if (!picked.includes(card.id)) picked.push(card.id);
  }
  return picked.map((id) => ({ id, upgraded: false }));
}

export function cardView(instance) {
  const base = CARD_BY_ID[instance.id];
  if (!instance.upgraded || !base.up) return { ...base, upgraded: false };
  return {
    ...base,
    name: `${base.name}+`,
    cost: base.up.cost ?? base.cost,
    text: base.up.text,
    fx: base.up.fx,
    upgraded: true,
  };
}
