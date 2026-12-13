// The conservatory's inhabitants. Each enemy is a body (HP, shape, hue) and
// a pattern of intents it cycles through — the intent is always shown above
// its head before it acts, so every turn is a planning problem.
//
// Intent kinds: attack {dmg, hits}, defend {block}, buff {bloom},
// hex {wilt|exposed|rot}, drain {dmg, heal}.

const E = (id, name, hp, shape, hue, scale, pattern) =>
  ({ id, name, hp, shape, hue, scale, pattern });

export const ENEMIES = {
  'moss-imp': E('moss-imp', 'Moss Imp', 26, 'imp', 130, 0.82, [
    { kind: 'attack', dmg: 6 },
    { kind: 'attack', dmg: 4, hits: 2 },
    { kind: 'defend', block: 6 },
  ]),
  'glass-beetle': E('glass-beetle', 'Glass Beetle', 34, 'beetle', 190, 0.9, [
    { kind: 'defend', block: 8 },
    { kind: 'attack', dmg: 8 },
    { kind: 'attack', dmg: 11 },
  ]),
  'pollen-wraith': E('pollen-wraith', 'Pollen Wraith', 24, 'wraith', 320, 0.95, [
    { kind: 'hex', wilt: 1 },
    { kind: 'attack', dmg: 7 },
    { kind: 'attack', dmg: 5, hits: 2 },
  ]),
  'root-hound': E('root-hound', 'Root Hound', 40, 'hound', 95, 1.0, [
    { kind: 'attack', dmg: 9 },
    { kind: 'attack', dmg: 6, hits: 2 },
    { kind: 'buff', bloom: 2 },
  ]),
  'tide-sentry': E('tide-sentry', 'Tide Sentry', 48, 'sentry', 205, 1.05, [
    { kind: 'attack', dmg: 10 },
    { kind: 'defend', block: 10 },
    { kind: 'attack', dmg: 7, hits: 2 },
  ]),
  'spore-mother': E('spore-mother', 'Spore Mother', 44, 'mother', 275, 1.1, [
    { kind: 'hex', rot: 2 },
    { kind: 'attack', dmg: 8 },
    { kind: 'buff', bloom: 2 },
    { kind: 'attack', dmg: 12 },
  ]),
  'bramble-knight': E('bramble-knight', 'Bramble Knight', 68, 'knight', 115, 1.18, [
    { kind: 'attack', dmg: 12 },
    { kind: 'defend', block: 12 },
    { kind: 'attack', dmg: 8, hits: 2 },
    { kind: 'buff', bloom: 3 },
  ]),
  'drowned-choir': E('drowned-choir', 'The Drowned Choir', 58, 'choir', 235, 1.15, [
    { kind: 'hex', exposed: 1 },
    { kind: 'attack', dmg: 6, hits: 3 },
    { kind: 'drain', dmg: 9, heal: 6 },
  ]),
  'mother-root': E('mother-root', 'Mother Root', 132, 'boss', 150, 1.55, [
    { kind: 'attack', dmg: 13 },
    { kind: 'hex', rot: 3 },
    { kind: 'attack', dmg: 8, hits: 2 },
    { kind: 'buff', bloom: 3 },
    { kind: 'attack', dmg: 17 },
    { kind: 'defend', block: 16 },
  ]),
};

// Encounter tables by depth: early floors teach, late floors combine.
export function rollEncounter(rng, floor, kind) {
  if (kind === 'boss') return ['mother-root'];
  if (kind === 'elite') return [rng.pick(['bramble-knight', 'drowned-choir'])];
  if (floor <= 2) return rng.sample(['moss-imp', 'glass-beetle', 'pollen-wraith'], rng.int(1, 2));
  if (floor <= 4) {
    return rng.pick([
      ['root-hound'], ['tide-sentry'], ['moss-imp', 'pollen-wraith'],
      ['glass-beetle', 'moss-imp'], ['spore-mother'],
    ]);
  }
  return rng.pick([
    ['root-hound', 'pollen-wraith'], ['tide-sentry', 'moss-imp'],
    ['spore-mother', 'glass-beetle'], ['root-hound', 'root-hound'],
    ['tide-sentry', 'pollen-wraith'],
  ]);
}

export function spawnEnemy(id, rng, floor) {
  const base = ENEMIES[id];
  const hpBonus = Math.floor(floor * 1);
  return {
    ...base,
    maxHp: base.hp + hpBonus,
    hp: base.hp + hpBonus,
    block: 0,
    rot: 0,
    exposed: 0,
    wilt: 0,
    bloom: 0,
    step: rng.int(0, base.pattern.length - 1),
    intent: null,
    dead: false,
  };
}

export function nextIntent(enemy) {
  enemy.intent = enemy.pattern[enemy.step % enemy.pattern.length];
  enemy.step += 1;
  return enemy.intent;
}

export function intentLabel(intent, enemy) {
  const bloom = enemy.bloom || 0;
  switch (intent.kind) {
    case 'attack': {
      const dmg = Math.max(0, intent.dmg + bloom);
      return intent.hits > 1 ? `⚔ ${dmg}×${intent.hits}` : `⚔ ${dmg}`;
    }
    case 'defend': return `🛡 ${intent.block}`;
    case 'buff': return `⬆ Bloom +${intent.bloom}`;
    case 'hex':
      if (intent.rot) return `☠ Rot ${intent.rot}`;
      if (intent.wilt) return `🍂 Wilt ${intent.wilt}`;
      return `◎ Exposed ${intent.exposed}`;
    case 'drain': return `⚔ ${intent.dmg + bloom} drain`;
    default: return '?';
  }
}

export function intentTitle(intent) {
  switch (intent.kind) {
    case 'attack': return 'It will attack you. Block or kill it first.';
    case 'defend': return 'It will gain Block.';
    case 'buff': return 'It is growing stronger: its attacks will hit harder.';
    case 'hex': return 'It will curse you.';
    case 'drain': return 'It will bite and heal itself.';
    default: return '';
  }
}
