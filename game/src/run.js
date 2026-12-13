// Run state: the keeper, the deck, the map, and everything that happens
// between fights — rewards, benches, shrines and the keeper's stall.

import { rollCardRewards, startingDeck } from './cards.js';
import { rollEncounter } from './enemies.js';
import { generateMap, roomById } from './mapgen.js';
import { RELIC_BY_ID, rollRelic } from './relics.js';
import { makeRng } from './rng.js';

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed,
    rng,
    hp: 84,
    maxHp: 84,
    gold: 40,
    deck: startingDeck(),
    relics: [],
    map: generateMap(rng),
    floor: 0,
    roomId: null,
    kills: 0,
    startedAt: Date.now(),
  };
}

export function reachableRooms(run) {
  if (!run.roomId) return run.map[0];
  const room = roomById(run.map, run.roomId);
  return room.next.map((id) => roomById(run.map, id));
}

export function enterRoom(run, room) {
  run.roomId = room.id;
  run.floor = room.floor + 1;
  room.done = true;
  if (room.kind === 'battle' || room.kind === 'elite' || room.kind === 'boss') {
    return { screen: 'combat', enemies: rollEncounter(run.rng, run.floor, room.kind), kind: room.kind };
  }
  return { screen: room.kind };
}

export function combatRewards(run, kind) {
  const goldBase = kind === 'boss' ? 0 : kind === 'elite' ? run.rng.int(28, 40) : run.rng.int(12, 24);
  const gold = Math.round(goldBase * (run.relics.includes('copper-bell') ? 1.25 : 1));
  return {
    gold,
    cards: kind === 'boss' ? [] : rollCardRewards(run.rng, run.floor),
    relic: kind === 'elite' ? rollRelic(run.rng, run.relics) : null,
  };
}

export function gainRelic(run, relicId) {
  if (!relicId || run.relics.includes(relicId)) return;
  run.relics.push(relicId);
  if (relicId === 'ember-heart') {
    run.maxHp += 12;
    run.hp = Math.min(run.maxHp, run.hp + 12);
  }
}

export function restHealAmount(run) {
  return Math.round(run.maxHp * 0.3) + (run.relics.includes('moon-moth') ? 10 : 0);
}

export function upgradableCards(run) {
  return run.deck
    .map((instance, index) => ({ instance, index }))
    .filter(({ instance }) => !instance.upgraded);
}

export function upgradeCard(run, deckIndex) {
  if (run.deck[deckIndex]) run.deck[deckIndex].upgraded = true;
}

// --- shrines: small gambles with readable stakes ---------------------------

export const EVENTS = [
  {
    id: 'fountain',
    title: 'The Fountain of Teeth',
    body: 'A marble fountain weeps clear water through a ring of stone teeth. The water smells of rain and iron.',
    choices: [
      { label: 'Drink deep', detail: 'Heal 18 HP', apply: (run) => { run.hp = Math.min(run.maxHp, run.hp + 18); return 'The water is cold and kind. You heal 18 HP.'; } },
      { label: 'Fill your flask and sell it', detail: 'Gain 45 gold', apply: (run) => { run.gold += 45; return 'The stall-keeper pays well for fountain water. +45 gold.'; } },
      { label: 'Leave it be', detail: 'Nothing happens', apply: () => 'You walk on, thirsty but unbitten.' },
    ],
  },
  {
    id: 'statue',
    title: 'The Grafting Saint',
    body: 'A statue of the first keeper holds out a bronze hand. Gardeners once left a cutting here and took a stronger one home.',
    choices: [
      { label: 'Offer a cutting', detail: 'Lose 6 HP, upgrade a random card', apply: (run) => {
          run.hp = Math.max(1, run.hp - 6);
          const pool = upgradableCards(run);
          if (!pool.length) return 'The saint has nothing left to teach your deck.';
          const pick = run.rng.pick(pool);
          upgradeCard(run, pick.index);
          return 'The bronze hand closes, then opens on a brighter leaf. A card is upgraded.';
        } },
      { label: 'Pray quietly', detail: 'Heal 8 HP', apply: (run) => { run.hp = Math.min(run.maxHp, run.hp + 8); return 'Somewhere, water drips in time with your breathing. +8 HP.'; } },
    ],
  },
  {
    id: 'aviary',
    title: 'The Drowned Aviary',
    body: 'Glass birds hang in flooded cages, still singing through the water. One cage door is ajar; something glitters inside.',
    choices: [
      { label: 'Reach in', detail: '50%: a relic. 50%: lose 10 HP', apply: (run) => {
          if (run.rng.chance(0.5)) {
            const relic = rollRelic(run.rng, run.relics);
            if (relic) { gainRelic(run, relic); return `Your fingers close on the ${RELIC_BY_ID[relic].name}.`; }
            run.gold += 60; return 'A purse of old coins. +60 gold.';
          }
          run.hp = Math.max(1, run.hp - 10);
          return 'Glass beaks. So many glass beaks. You lose 10 HP.';
        } },
      { label: 'Sing back', detail: 'Gain 30 gold', apply: (run) => { run.gold += 30; return 'The choir approves. Coins rain from the cages. +30 gold.'; } },
    ],
  },
  {
    id: 'greenhouse-heart',
    title: 'A Warm Glass Heart',
    body: 'At the crossing of four flooded aisles beats a heart of green glass, slow as a tide. It would fit in your chest. Probably.',
    choices: [
      { label: 'Take it in', detail: '+10 max HP, lose 8 HP now', apply: (run) => {
          run.maxHp += 10;
          run.hp = Math.max(1, run.hp - 8);
          return 'It beats beside your own heart, out of time. +10 max HP.';
        } },
      { label: 'Rest beside it', detail: 'Heal 14 HP', apply: (run) => { run.hp = Math.min(run.maxHp, run.hp + 14); return 'Warmth spreads through the floodwater. +14 HP.'; } },
    ],
  },
];

export function rollEvent(run) {
  return run.rng.pick(EVENTS);
}

// --- the keeper's stall -----------------------------------------------------

export function rollShop(run) {
  const cards = rollCardRewards(run.rng, run.floor + 2).map((instance) => ({
    instance,
    price: run.rng.int(45, 85),
    sold: false,
  }));
  return {
    cards,
    relic: rollRelic(run.rng, run.relics),
    relicPrice: 150,
    relicSold: false,
    healPrice: 40,
    healAmount: 20,
    removePrice: 75,
  };
}

export function runSummary(run, won) {
  const minutes = Math.max(1, Math.round((Date.now() - run.startedAt) / 60000));
  return {
    won,
    floor: run.floor,
    kills: run.kills,
    deckSize: run.deck.length,
    relics: run.relics.length,
    gold: run.gold,
    minutes,
    seed: run.seed,
  };
}
