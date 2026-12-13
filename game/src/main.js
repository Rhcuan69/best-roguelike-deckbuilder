// Boot and wiring: owns the app state, routes clicks and keys to the
// engine, and stages deterministic scenes for screenshots (?shot=…).

import { cardView, rollCardRewards } from './cards.js';
import { endPlayerTurn, incomingDamage, playCard, startCombat } from './combat.js';
import { flash, floatText, shake, sound } from './fx.js';
import {
  combatHtml, deckHtml, endHtml, eventHtml, mapHtml, restHtml,
  rewardHtml, shopHtml, titleHtml,
} from './render.js';
import { seedFromUrl } from './rng.js';
import {
  combatRewards, enterRoom, gainRelic, newRun, reachableRooms,
  restHealAmount, rollEvent, rollShop, runSummary, upgradableCards, upgradeCard,
} from './run.js';

const stage = document.getElementById('stage');
const params = new URLSearchParams(location.search);
const seed = seedFromUrl();

const app = {
  screen: 'title',
  run: null,
  combat: null,
  combatKind: 'battle',
  rewards: null,
  event: null,
  eventOutcome: null,
  shop: null,
  selected: null,
  showDeck: false,
  busy: false,
};

function draw() {
  const run = app.run;
  let html = '';
  switch (app.screen) {
    case 'title': html = titleHtml(seed); break;
    case 'map': html = mapHtml(run, reachableRooms(run)); break;
    case 'combat': html = combatHtml(run, app.combat, {
      selected: app.selected,
      selectedTarget: app.selected === null ? null
        : cardView(app.combat.hand[app.selected]).target,
      incoming: incomingDamage(app.combat),
    }); break;
    case 'reward': html = rewardHtml(run, app.rewards); break;
    case 'rest': html = restHtml(run, restHealAmount(run), upgradableCards(run)); break;
    case 'event': html = eventHtml(run, app.event, app.eventOutcome); break;
    case 'shop': html = shopHtml(run, app.shop); break;
    case 'end': html = endHtml(run, runSummary(run, app.won)); break;
  }
  stage.innerHTML = html + (app.showDeck && run ? deckHtml(run) : '');
}

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
addEventListener('resize', fitStage);

function startRun() {
  app.run = newRun(seed);
  app.screen = 'map';
  app.selected = null;
  sound('click');
  draw();
}

function goMap() {
  app.screen = 'map';
  app.selected = null;
  draw();
}

function enterChosenRoom(roomId) {
  const room = reachableRooms(app.run).find((r) => r.id === roomId);
  if (!room) return;
  const next = enterRoom(app.run, room);
  sound('click');
  if (next.screen === 'combat') {
    app.combatKind = next.kind;
    app.combat = startCombat(app.run, next.enemies);
    app.screen = 'combat';
  } else if (next.screen === 'event') {
    app.event = rollEvent(app.run);
    app.eventOutcome = null;
    app.screen = 'event';
  } else if (next.screen === 'shop') {
    app.shop = rollShop(app.run);
    app.screen = 'shop';
  } else {
    app.screen = next.screen;
  }
  app.selected = null;
  draw();
}

function animateEvents(events) {
  for (const event of events ?? []) {
    if (event.type === 'hit' || event.type === 'rot') {
      const i = app.combat.enemies.indexOf(event.target);
      const el = stage.querySelector(`[data-enemy="${i}"] .enemy-art`);
      flash(el); shake(el, event.amount >= 12 ? 1.6 : 1);
      floatText(el, event.amount > 0 ? `-${event.amount}` : 'Blocked',
        event.type === 'rot' ? 'rot-num' : 'dmg-num');
      sound('hit');
    } else if (event.type === 'player-hit') {
      const el = stage.querySelector('[data-hero] .hero-art');
      if (event.amount > 0) { flash(el); shake(stage, 0.7); floatText(el, `-${event.amount}`, 'hurt-num'); sound('hurt'); }
      else if (event.blocked > 0) { floatText(el, 'Blocked', 'block-num'); sound('block'); }
    } else if (event.type === 'block') {
      floatText(stage.querySelector('[data-hero] .hero-art'), `🛡 +${event.amount}`, 'block-num');
      sound('block');
    } else if (event.type === 'death') {
      const i = app.combat.enemies.indexOf(event.target);
      floatText(stage.querySelector(`[data-enemy="${i}"]`), '✦', 'death-num');
    }
  }
}

function afterCombatCheck() {
  const state = app.combat;
  if (!state.over) return false;
  app.busy = true;
  setTimeout(() => {
    app.busy = false;
    if (state.won) {
      app.run.kills += state.enemies.length;
      sound('win');
      if (app.run.relics.includes('tide-pearl')) {
        app.run.hp = Math.min(app.run.maxHp, app.run.hp + 4);
      }
      if (app.combatKind === 'boss') {
        app.won = true;
        app.screen = 'end';
      } else {
        app.rewards = combatRewards(app.run, app.combatKind);
        app.run.gold += app.rewards.gold;
        if (app.rewards.relic) gainRelic(app.run, app.rewards.relic);
        app.screen = 'reward';
      }
    } else {
      sound('lose');
      app.won = false;
      app.screen = 'end';
    }
    app.selected = null;
    draw();
  }, 900);
  return true;
}

function tryPlay(index, target) {
  const events = playCard(app.run, app.combat, index, target);
  if (!events) return;
  app.selected = null;
  sound('play');
  draw();
  animateEvents(events);
  afterCombatCheck();
}

function selectCard(index) {
  if (app.busy || app.screen !== 'combat') return;
  const card = cardView(app.combat.hand[index]);
  if (card.cost > app.combat.energy) return;
  if (card.target === 'enemy') {
    const alive = app.combat.enemies.filter((e) => !e.dead);
    if (alive.length === 1) { tryPlay(index, alive[0]); return; }
    app.selected = app.selected === index ? null : index;
    sound('click');
    draw();
  } else {
    tryPlay(index, null);
  }
}

function endTurn() {
  if (app.busy || app.screen !== 'combat' || app.combat.over) return;
  app.selected = null;
  const events = endPlayerTurn(app.run, app.combat);
  draw();
  animateEvents(events);
  sound('draw');
  afterCombatCheck();
}

const actions = {
  'start-run': startRun,
  'enter-room': (el) => enterChosenRoom(el.dataset.room),
  'select-card': (el) => selectCard(Number(el.dataset.index)),
  'target-enemy': (el) => {
    if (app.selected !== null) tryPlay(app.selected, app.combat.enemies[Number(el.dataset.index)]);
  },
  'end-turn': endTurn,
  'take-card': (el) => {
    app.run.deck.push(app.rewards.cards[Number(el.dataset.index)]);
    sound('coin');
    goMap();
  },
  'skip-card': goMap,
  'rest-heal': () => {
    app.run.hp = Math.min(app.run.maxHp, app.run.hp + restHealAmount(app.run));
    sound('win');
    goMap();
  },
  'upgrade-card': (el) => {
    upgradeCard(app.run, Number(el.dataset.index));
    sound('coin');
    goMap();
  },
  'event-choice': (el) => {
    app.eventOutcome = app.event.choices[Number(el.dataset.index)].apply(app.run);
    sound('coin');
    draw();
  },
  'leave-room': goMap,
  'buy-card': (el) => {
    const slot = app.shop.cards[Number(el.dataset.index)];
    if (slot.sold || app.run.gold < slot.price) return;
    app.run.gold -= slot.price;
    slot.sold = true;
    app.run.deck.push(slot.instance);
    sound('coin');
    draw();
  },
  'buy-relic': () => {
    if (app.shop.relicSold || app.run.gold < app.shop.relicPrice) return;
    app.run.gold -= app.shop.relicPrice;
    app.shop.relicSold = true;
    gainRelic(app.run, app.shop.relic);
    sound('coin');
    draw();
  },
  'buy-heal': () => {
    if (app.run.gold < app.shop.healPrice) return;
    app.run.gold -= app.shop.healPrice;
    app.run.hp = Math.min(app.run.maxHp, app.run.hp + app.shop.healAmount);
    sound('win');
    draw();
  },
  'view-deck': () => { app.showDeck = true; draw(); },
  'close-deck': () => { app.showDeck = false; draw(); },
};

stage.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const fn = actions[el.dataset.action];
  if (fn) fn(el, event);
});

addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (app.showDeck) { app.showDeck = false; draw(); }
    else if (app.selected !== null) { app.selected = null; draw(); }
    return;
  }
  if (app.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) { startRun(); return; }
  if (app.screen !== 'combat' || app.showDeck) return;
  if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); endTurn(); return; }
  const n = Number(event.key);
  if (n >= 1 && n <= app.combat.hand.length) selectCard(n - 1);
});

// Screenshot staging: ?shot=combat|map|reward|boss builds a real mid-run
// state from the same engine, so screenshots are honest renders.
function stageShot(kind) {
  app.run = newRun(seed);
  const run = app.run;
  run.floor = 5;
  run.hp = 63;
  run.gold = 137;
  run.relics = ['brass-lantern', 'glass-rose', 'seed-pouch'];
  run.deck.push(
    { id: 'canopy-crash', upgraded: true }, { id: 'venom-bloom', upgraded: false },
    { id: 'sun-lance', upgraded: false }, { id: 'photosynthesis', upgraded: false },
    { id: 'mirror-mist', upgraded: true }, { id: 'double-prune', upgraded: false },
  );
  run.map[0].forEach((r) => { r.done = true; });
  run.map[1].forEach((r) => { r.done = true; });
  run.roomId = run.map[1][0].id;
  if (kind === 'map') { app.screen = 'map'; return; }
  if (kind === 'reward') {
    app.rewards = { gold: 23, cards: rollCardRewards(run.rng, 5), relic: null };
    app.screen = 'reward';
    return;
  }
  const enemies = kind === 'boss' ? ['mother-root'] : ['spore-mother', 'root-hound'];
  app.combatKind = kind === 'boss' ? 'boss' : 'battle';
  app.combat = startCombat(run, enemies);
  app.combat.turn = 3;
  app.combat.block = 9;
  app.combat.bloom = 2;
  app.combat.enemies[0].rot = 3;
  if (app.combat.enemies[1]) app.combat.enemies[1].exposed = 1;
  app.combat.log = kind === 'boss'
    ? ['— Turn 3 —', 'Mother Root blooms (+3 damage).', 'Venom Bloom: Mother Root gains 3 Rot.']
    : ['— Turn 3 —', 'Canopy Crash strikes for 11.', 'Spore Mother gains 3 Rot.'];
  if (kind === 'boss') {
    app.combat.enemies[0].intent = { kind: 'attack', dmg: 17 };
    app.combat.enemies[0].bloom = 3;
    app.combat.enemies[0].hp = 96;
  }
  app.screen = 'combat';
}

const shot = params.get('shot');
if (shot) stageShot(shot);
fitStage();
draw();
