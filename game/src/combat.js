// Combat engine: turns, energy, piles, statuses and enemy intents.
// Pure state transitions — render.js draws the state, fx.js animates it.
// Every mutation appends to state.log so the fight narrates itself.

import { cardView } from './cards.js';
import { nextIntent, spawnEnemy } from './enemies.js';

export function startCombat(run, enemyIds) {
  const state = {
    turn: 0,
    energy: 0,
    maxEnergy: 3,
    drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    enemies: enemyIds.map((id) => spawnEnemy(id, run.rng, run.floor)),
    block: run.relics.includes('glass-rose') ? 8 : 0,
    bloom: 0,
    rooted: 0,
    thorns: 0,
    wilt: 0,
    exposed: 0,
    powers: { photo: 0, regen: 0, draw: 0 },
    firstAttackBonus: run.relics.includes('iron-trowel') ? 6 : 0,
    log: [],
    over: false,
    won: false,
  };
  for (const enemy of state.enemies) nextIntent(enemy);
  beginPlayerTurn(run, state, true);
  return state;
}

export function beginPlayerTurn(run, state, first = false) {
  state.turn += 1;
  if (!first) state.block = 0;
  state.energy = state.maxEnergy
    + (first && run.relics.includes('brass-lantern') ? 1 : 0);
  if (state.powers.photo) state.block += state.powers.photo;
  if (state.powers.regen) healPlayer(run, state, state.powers.regen);
  const drawCount = 5 + state.powers.draw
    + (first && run.relics.includes('seed-pouch') ? 1 : 0);
  drawCards(run, state, drawCount);
  state.log.push(`— Turn ${state.turn} —`);
}

export function drawCards(run, state, n) {
  for (let i = 0; i < n; i++) {
    if (state.hand.length >= 10) return;
    if (!state.drawPile.length) {
      if (!state.discardPile.length) return;
      state.drawPile = run.rng.shuffle(state.discardPile);
      state.discardPile = [];
      state.log.push('The discard pile is shuffled back into the deck.');
    }
    state.hand.push(state.drawPile.pop());
  }
}

export function healPlayer(run, state, n) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + n);
  if (run.hp > before) state.log.push(`You mend ${run.hp - before} HP.`);
}

function damageEnemy(state, enemy, raw, events) {
  let dmg = raw;
  if (enemy.exposed > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const through = dmg - blocked;
  enemy.hp -= through;
  events.push({ type: 'hit', target: enemy, amount: through, blocked });
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    enemy.hp = 0;
    state.log.push(`${enemy.name} withers away.`);
    events.push({ type: 'death', target: enemy });
  }
  return through;
}

function damagePlayer(run, state, raw, source, events) {
  let dmg = raw;
  if (source && source.wilt > 0) dmg = Math.floor(dmg * 0.75);
  if (state.exposed > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(state.block, dmg);
  state.block -= blocked;
  const through = dmg - blocked;
  run.hp -= through;
  events.push({ type: 'player-hit', amount: through, blocked });
  if (through > 0) state.log.push(`You take ${through} damage.`);
  if (state.thorns > 0 && source && !source.dead) {
    damageEnemy(state, source, state.thorns, events);
  }
}

// Play hand[index] at target (an enemy, or null). Returns animation events,
// or null when the card cannot be played.
export function playCard(run, state, index, target) {
  const instance = state.hand[index];
  if (!instance || state.over) return null;
  const card = cardView(instance);
  if (card.cost > state.energy) return null;
  if (card.target === 'enemy' && (!target || target.dead)) return null;

  state.energy -= card.cost;
  state.hand.splice(index, 1);
  const events = [{ type: 'play', card }];
  const fx = card.fx;
  const targets = card.target === 'all'
    ? state.enemies.filter((e) => !e.dead)
    : card.target === 'enemy' ? [target] : [];

  if (fx.dmg) {
    let bonus = state.bloom;
    if (card.type === 'attack' && state.firstAttackBonus) {
      bonus += state.firstAttackBonus;
      state.firstAttackBonus = 0;
    }
    for (const enemy of targets) {
      for (let hit = 0; hit < (fx.hits ?? 1); hit++) {
        if (!enemy.dead) damageEnemy(state, enemy, fx.dmg + bonus, events);
      }
    }
    state.log.push(`${card.name} strikes for ${fx.dmg + bonus}${fx.hits > 1 ? ` ×${fx.hits}` : ''}.`);
  }
  for (const enemy of targets) {
    if (fx.rot) { enemy.rot += fx.rot; state.log.push(`${enemy.name} gains ${fx.rot} Rot.`); }
    if (fx.exposed) enemy.exposed += fx.exposed;
    if (fx.wilt) enemy.wilt += fx.wilt;
  }
  if (fx.block) {
    const gained = fx.block + state.rooted;
    state.block += gained;
    events.push({ type: 'block', amount: gained });
    state.log.push(`You gain ${gained} Block.`);
  }
  if (fx.draw) drawCards(run, state, fx.draw);
  if (fx.energy) state.energy += fx.energy;
  if (fx.heal) healPlayer(run, state, fx.heal);
  if (fx.bloom) { state.bloom += fx.bloom; state.log.push(`Your Bloom grows to ${state.bloom}.`); }
  if (fx.rooted) { state.rooted += fx.rooted; state.log.push(`Your roots deepen (${state.rooted}).`); }
  if (fx.thorns) { state.thorns += fx.thorns; state.log.push(`Thorns bristle (${state.thorns}).`); }
  if (fx.power) {
    state.powers[fx.power] += fx.powerN;
    state.log.push(`${card.name} takes root.`);
  }

  if (fx.exhaust || card.type === 'power') state.exhaustPile.push(instance);
  else state.discardPile.push(instance);
  checkEnd(run, state);
  return events;
}

export function endPlayerTurn(run, state) {
  if (state.over) return [];
  const events = [];
  // Retain cards stay; the rest of the hand is discarded.
  state.hand = state.hand.filter((instance) => {
    if (cardView(instance).fx.retain) return true;
    state.discardPile.push(instance);
    return false;
  });
  for (const enemy of state.enemies) {
    if (enemy.dead) continue;
    if (enemy.rot > 0) {
      enemy.hp -= enemy.rot;
      events.push({ type: 'rot', target: enemy, amount: enemy.rot });
      state.log.push(`Rot eats ${enemy.name} for ${enemy.rot}.`);
      enemy.rot -= 1;
      if (enemy.hp <= 0) {
        enemy.dead = true; enemy.hp = 0;
        state.log.push(`${enemy.name} withers away.`);
        events.push({ type: 'death', target: enemy });
        continue;
      }
    }
    enemy.block = 0;
    actEnemy(run, state, enemy, events);
    if (run.hp <= 0) break;
    enemy.exposed = Math.max(0, enemy.exposed - 1);
    enemy.wilt = Math.max(0, enemy.wilt - 1);
    nextIntent(enemy);
  }
  state.exposed = Math.max(0, state.exposed - 1);
  state.wilt = Math.max(0, state.wilt - 1);
  if (!checkEnd(run, state)) beginPlayerTurn(run, state);
  return events;
}

function actEnemy(run, state, enemy, events) {
  const intent = enemy.intent;
  events.push({ type: 'enemy-act', target: enemy, intent });
  switch (intent.kind) {
    case 'attack':
      for (let hit = 0; hit < (intent.hits ?? 1); hit++) {
        if (run.hp > 0) damagePlayer(run, state, intent.dmg + enemy.bloom, enemy, events);
      }
      break;
    case 'defend':
      enemy.block += intent.block;
      state.log.push(`${enemy.name} hardens (+${intent.block} Block).`);
      break;
    case 'buff':
      enemy.bloom += intent.bloom;
      state.log.push(`${enemy.name} blooms (+${intent.bloom} damage).`);
      break;
    case 'hex':
      if (intent.wilt) { state.wilt += intent.wilt; state.log.push('Pollen wilts your arms.'); }
      if (intent.exposed) { state.exposed += intent.exposed; state.log.push('You stand Exposed.'); }
      if (intent.rot) {
        damagePlayer(run, state, intent.rot, null, events);
        state.log.push(`Spores burn you for ${intent.rot}.`);
      }
      break;
    case 'drain': {
      const before = run.hp;
      damagePlayer(run, state, intent.dmg + enemy.bloom, enemy, events);
      const healed = Math.min(intent.heal, Math.max(0, before - run.hp));
      enemy.hp = Math.min(enemy.maxHp, enemy.hp + healed);
      if (healed) state.log.push(`${enemy.name} drinks ${healed} HP.`);
      break;
    }
  }
}

function checkEnd(run, state) {
  if (state.enemies.every((e) => e.dead)) {
    state.over = true;
    state.won = true;
    state.log.push('The hall falls quiet. You win.');
    return true;
  }
  if (run.hp <= 0) {
    run.hp = 0;
    state.over = true;
    state.won = false;
    state.log.push('The lantern gutters out…');
    return true;
  }
  return false;
}

export function incomingDamage(state) {
  let total = 0;
  for (const enemy of state.enemies) {
    if (enemy.dead || !enemy.intent) continue;
    const intent = enemy.intent;
    if (intent.kind === 'attack' || intent.kind === 'drain') {
      let dmg = intent.dmg + enemy.bloom;
      if (enemy.wilt > 0) dmg = Math.floor(dmg * 0.75);
      if (state.exposed > 0) dmg = Math.floor(dmg * 1.5);
      total += dmg * (intent.hits ?? 1);
    }
  }
  return total;
}
