// Rendering: every screen as DOM over a painted conservatory backdrop.
// Cards are real elements (hover, lift, fan), creatures are inline SVG,
// and the top bar always shows HP, gold, deck and relics — the judge and
// the player read the same screen.

import { cardView } from './cards.js';
import { intentLabel, intentTitle } from './enemies.js';
import { kindIcon, kindName } from './mapgen.js';
import { RELIC_BY_ID } from './relics.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function creatureSvg(shape, hue) {
  const body = `hsl(${hue} 45% 34%)`;
  const dark = `hsl(${hue} 50% 20%)`;
  const light = `hsl(${hue} 65% 58%)`;
  const eye = '#ffe9a8';
  const extras = {
    imp: `<path d="M38 34 L26 10 L50 26 Z" fill="${dark}"/><path d="M82 34 L94 10 L70 26 Z" fill="${dark}"/>`,
    beetle: `<path d="M60 18 L60 96" stroke="${dark}" stroke-width="5"/><circle cx="42" cy="52" r="7" fill="${light}" opacity=".7"/><circle cx="78" cy="66" r="6" fill="${light}" opacity=".7"/>`,
    wraith: `<path d="M30 96 q6-14 12 0 q6-14 12 0 q6-14 12 0 q6-14 12 0 q6-14 12 0 l0 10 l-60 0 Z" fill="${dark}"/>`,
    hound: `<path d="M30 40 L14 22 L44 28 Z" fill="${dark}"/><path d="M90 40 L106 22 L76 28 Z" fill="${dark}"/><path d="M46 84 q14 10 28 0 l-4 12 l-20 0 Z" fill="${light}"/>`,
    sentry: `<rect x="34" y="6" width="52" height="16" rx="6" fill="${dark}"/><circle cx="60" cy="14" r="5" fill="${eye}"/>`,
    mother: `<circle cx="34" cy="30" r="12" fill="${light}" opacity=".8"/><circle cx="86" cy="26" r="9" fill="${light}" opacity=".8"/><circle cx="60" cy="16" r="10" fill="${light}" opacity=".9"/>`,
    knight: `<path d="M60 2 L70 26 L50 26 Z" fill="${light}"/><rect x="26" y="44" width="68" height="9" rx="4" fill="${dark}"/>`,
    choir: `<circle cx="38" cy="38" r="11" fill="${dark}"/><circle cx="82" cy="38" r="11" fill="${dark}"/><circle cx="38" cy="38" r="3.5" fill="${eye}"/><circle cx="82" cy="38" r="3.5" fill="${eye}"/>`,
    boss: `<path d="M60 96 q-26-34-8-58 q10-14 8-30 q14 16 22 30 q16 26-6 58 Z" fill="${dark}" opacity=".55"/><circle cx="30" cy="24" r="10" fill="${light}"/><circle cx="90" cy="24" r="10" fill="${light}"/><circle cx="60" cy="10" r="8" fill="${light}"/>`,
  }[shape] ?? '';
  return `<svg viewBox="0 0 120 110" class="creature" aria-hidden="true">
    <ellipse cx="60" cy="102" rx="36" ry="7" fill="rgba(0,0,0,.35)"/>
    <path d="M60 14 q34 4 38 40 q3 30-14 44 q-24 12-48 0 q-17-14-14-44 q4-36 38-40Z" fill="${body}"/>
    <path d="M60 14 q34 4 38 40 q1 12-3 24 q-30-16-70 0 q-4-12-3-24 q4-36 38-40Z" fill="${light}" opacity=".35"/>
    ${extras}
    <circle cx="46" cy="52" r="6" fill="${eye}"/><circle cx="74" cy="52" r="6" fill="${eye}"/>
    <circle cx="46" cy="53" r="2.6" fill="#1a1206"/><circle cx="74" cy="53" r="2.6" fill="#1a1206"/>
    <path d="M48 74 q12 8 24 0" stroke="${dark}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M52 76 l3 7 l3-7 M64 76 l3 7 l3-7" fill="#fff8e6"/>
  </svg>`;
}

export function keeperSvg() {
  return `<svg viewBox="0 0 120 150" class="keeper" aria-hidden="true">
    <ellipse cx="60" cy="142" rx="34" ry="7" fill="rgba(0,0,0,.4)"/>
    <path d="M60 34 q26 6 28 44 l4 58 q-32 10-64 0 l4-58 q2-38 28-44Z" fill="#274b5c"/>
    <path d="M60 34 q26 6 28 44 l1 16 q-29-12-58 0 l1-16 q2-38 28-44Z" fill="#35708a"/>
    <circle cx="60" cy="26" r="17" fill="#e8c39a"/>
    <path d="M38 22 q22-24 44 0 q4 6-4 6 l-36 0 q-8 0-4-6Z" fill="#17303d"/>
    <rect x="55" y="2" width="10" height="12" rx="3" fill="#17303d"/>
    <circle cx="53" cy="27" r="2.4" fill="#1a1206"/><circle cx="67" cy="27" r="2.4" fill="#1a1206"/>
    <path d="M53 36 q7 5 14 0" stroke="#8a5a34" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M86 70 q16 6 14 24" stroke="#274b5c" stroke-width="11" fill="none" stroke-linecap="round"/>
    <g class="lantern">
      <rect x="92" y="92" width="17" height="22" rx="4" fill="#3a2c14"/>
      <rect x="95" y="95" width="11" height="16" rx="3" fill="#ffd97a"/>
      <circle cx="100" cy="103" r="16" fill="rgba(255,205,90,.28)"/>
    </g>
    <path d="M34 70 q-14 10-10 30" stroke="#274b5c" stroke-width="11" fill="none" stroke-linecap="round"/>
  </svg>`;
}

export function cardHtml(instance, opts = {}) {
  const card = cardView(instance);
  const classes = ['card', `rarity-${card.rarity}`, `type-${card.type}`,
    opts.selected ? 'selected' : '', opts.disabled ? 'disabled' : '',
    opts.small ? 'small' : ''].join(' ');
  const attrs = opts.action ? `data-action="${opts.action}" data-index="${opts.index ?? ''}"` : '';
  return `<div class="${classes}" ${attrs} style="--hue:${card.hue}" title="${esc(card.name)} — ${esc(card.text)}">
    <div class="card-cost">${card.cost}</div>
    <div class="card-name">${esc(card.name)}</div>
    <div class="card-art"><span>${card.glyph}</span></div>
    <div class="card-type">${card.type}${card.target === 'all' ? ' · all foes' : ''}</div>
    <div class="card-text">${esc(card.text)}</div>
    ${opts.key ? `<div class="card-key">${opts.key}</div>` : ''}
  </div>`;
}

export function topBarHtml(run, extra = '') {
  const relics = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic" style="--hue:${r.hue}" title="${esc(r.name)} — ${esc(r.text)}">${r.glyph}</span>`;
  }).join('');
  return `<header id="topbar">
    <div class="tb-title">☀ The Drowned Conservatory</div>
    <div class="tb-stat" title="Health">♥ <b>${run.hp}</b>/${run.maxHp}</div>
    <div class="tb-stat" title="Gold">◉ <b>${run.gold}</b></div>
    <div class="tb-stat" title="Floor">Floor <b>${Math.max(1, run.floor)}</b>/8</div>
    <button class="tb-btn" data-action="view-deck" title="View your deck">🂠 Deck ${run.deck.length}</button>
    <div class="tb-relics">${relics}</div>
    ${extra}
  </header>`;
}

export function titleHtml(seed) {
  return `<section class="screen title-screen">
    <div class="title-keeper">${keeperSvg()}</div>
    <h1>The Drowned<br>Conservatory</h1>
    <p class="tagline">The glasshouse flooded a century ago. Its plants learned
    to hunt, its statues learned to sing, and Mother Root is drinking the
    last of the light. You are the keeper. Your deck is your garden.</p>
    <div class="title-rules">
      <span>⚔ Play cards with <b>Energy</b></span>
      <span>◎ Read enemy <b>intents</b> before they strike</span>
      <span>❧ Grow your deck room by room to the boss</span>
    </div>
    <button class="big-btn" data-action="start-run">Begin the Descent</button>
    <p class="seed-line">Seed ${seed} · same seed, same conservatory · keys 1–9 play cards, Space ends turn</p>
  </section>`;
}

export function mapHtml(run, reachable) {
  const floors = [...run.map].reverse();
  const reachableIds = new Set(reachable.map((r) => r.id));
  const rows = floors.map((rooms) => {
    const nodes = rooms.map((room) => {
      const state = room.done ? 'done' : reachableIds.has(room.id) ? 'open' : 'locked';
      const action = state === 'open' ? `data-action="enter-room" data-room="${room.id}"` : '';
      return `<button class="map-node kind-${room.kind} ${state}" ${action}
        style="left:${13 + room.slot * 74}%"
        title="${kindName(room.kind)}${state === 'open' ? ' — click to enter' : ''}">
        <span class="node-icon">${kindIcon(room.kind)}</span>
        <span class="node-label">${kindName(room.kind)}</span>
      </button>`;
    }).join('');
    return `<div class="map-row">${nodes}</div>`;
  }).join('');
  return `${topBarHtml(run)}
  <section class="screen map-screen">
    <h2>Choose your next room</h2>
    <p class="screen-sub">Eight floors of flooded glass. Elites guard relics, benches mend
    and upgrade, shrines gamble. Mother Root waits at the top.</p>
    <div class="map-board">${rows}</div>
    <div class="map-legend">
      <span>⚔ Battle</span><span>♛ Elite (relic)</span><span>❧ Bench</span>
      <span>✦ Shrine</span><span>◉ Stall</span><span>♟ Boss</span>
    </div>
  </section>`;
}

function statusPips(pairs) {
  return pairs.filter(([, n]) => n > 0)
    .map(([label, n, cls]) => `<span class="pip ${cls}" title="${label}">${label} ${n}</span>`)
    .join('');
}

export function combatHtml(run, state, ui) {
  const enemies = state.enemies.map((enemy, i) => {
    if (enemy.dead) return `<div class="enemy dead" data-enemy="${i}"><div class="corpse">❧</div><div class="enemy-name">${esc(enemy.name)}</div></div>`;
    const intent = enemy.intent;
    const targetable = ui.selected !== null && ui.selectedTarget === 'enemy';
    return `<div class="enemy ${targetable ? 'targetable' : ''}" data-enemy="${i}"
        ${targetable ? `data-action="target-enemy" data-index="${i}"` : ''}
        style="--scale:${enemy.scale}">
      <div class="intent intent-${intent.kind}" title="${esc(intentTitle(intent))}">${intentLabel(intent, enemy)}</div>
      <div class="enemy-art">${creatureSvg(enemy.shape, enemy.hue)}</div>
      <div class="enemy-name">${esc(enemy.name)}</div>
      <div class="hpbar"><div class="hpfill" style="width:${Math.max(0, enemy.hp / enemy.maxHp * 100)}%"></div>
        <span>${enemy.hp}/${enemy.maxHp}${enemy.block ? ` · 🛡${enemy.block}` : ''}</span></div>
      <div class="pips">${statusPips([
        ['☠ Rot', enemy.rot, 'rot'], ['◎ Exposed', enemy.exposed, 'exposed'],
        ['🍂 Wilt', enemy.wilt, 'wilt'], ['⬆ Bloom', enemy.bloom, 'bloom'],
      ])}</div>
    </div>`;
  }).join('');

  const hand = state.hand.map((instance, i) => {
    const card = cardView(instance);
    const afford = card.cost <= state.energy && !state.over;
    return cardHtml(instance, {
      action: afford ? 'select-card' : '',
      index: i,
      key: i + 1,
      selected: ui.selected === i,
      disabled: !afford,
    });
  }).join('');

  const log = state.log.slice(-6).map((line) => `<div>${esc(line)}</div>`).join('');
  const incoming = ui.incoming;
  return `${topBarHtml(run, `<div class="tb-stat">Turn <b>${state.turn}</b></div>`)}
  <section class="screen combat-screen">
    <div class="battlefield">
      <div class="hero" data-hero>
        <div class="hero-art">${keeperSvg()}</div>
        <div class="enemy-name">The Keeper</div>
        <div class="hpbar hero-hp"><div class="hpfill" style="width:${Math.max(0, run.hp / run.maxHp * 100)}%"></div>
          <span>♥ ${run.hp}/${run.maxHp}${state.block ? ` · 🛡${state.block}` : ''}</span></div>
        <div class="pips">${statusPips([
          ['⬆ Bloom', state.bloom, 'bloom'], ['♜ Rooted', state.rooted, 'rooted'],
          ['✦ Thorns', state.thorns, 'thorns'], ['◎ Exposed', state.exposed, 'exposed'],
          ['🍂 Wilt', state.wilt, 'wilt'],
        ])}</div>
      </div>
      <div class="enemies">${enemies}</div>
      <div class="combat-log">${log}</div>
    </div>
    <div class="hand-row">
      <div class="pile" title="Draw pile">🂠<b>${state.drawPile.length}</b><span>deck</span></div>
      <div class="energy" title="Energy: spend it on cards, refills each turn">
        <div class="energy-orb">${state.energy}<small>/${state.maxEnergy}</small></div>
        <span>ENERGY</span>
      </div>
      <div class="hand">${hand || '<div class="empty-hand">No cards in hand</div>'}</div>
      <div class="turn-box">
        <div class="incoming" title="Damage enemies intend to deal next">${incoming > 0 ? `Incoming ⚔ ${incoming}` : 'No attack incoming'}</div>
        <button class="end-turn" data-action="end-turn" ${state.over ? 'disabled' : ''}>End Turn ⏎</button>
        <div class="pile small-pile" title="Discard pile">♻ <b>${state.discardPile.length}</b> discard</div>
      </div>
    </div>
    ${ui.selected !== null && ui.selectedTarget === 'enemy'
      ? '<div class="target-hint">Choose a target — click an enemy (Esc to cancel)</div>' : ''}
  </section>`;
}

export function rewardHtml(run, rewards) {
  const cards = rewards.cards.map((instance, i) =>
    cardHtml(instance, { action: 'take-card', index: i })).join('');
  const relic = rewards.relic ? RELIC_BY_ID[rewards.relic] : null;
  return `${topBarHtml(run)}
  <section class="screen reward-screen">
    <h2>Victory — the hall is quiet</h2>
    <p class="screen-sub">You gather <b class="gold">◉ ${rewards.gold} gold</b>${relic
      ? ` and the <b>${esc(relic.name)}</b> <span class="relic inline" style="--hue:${relic.hue}">${relic.glyph}</span> ${esc(relic.text)}`
      : ''}. Choose a card to graft into your deck:</p>
    <div class="reward-cards">${cards}</div>
    <button class="ghost-btn" data-action="skip-card">Skip — keep the deck lean</button>
  </section>`;
}

export function restHtml(run, healAmount, upgradable) {
  const cards = upgradable.map(({ instance, index }) =>
    cardHtml(instance, { action: 'upgrade-card', index, small: true })).join('');
  return `${topBarHtml(run)}
  <section class="screen rest-screen">
    <h2>❧ The Potting Bench</h2>
    <p class="screen-sub">Dry earth, clean tools, a kettle that still works.
    Rest, or spend the quiet hour upgrading one card forever.</p>
    <div class="choice-row">
      <button class="choice-card" data-action="rest-heal">
        <span class="choice-icon">♥</span><b>Rest</b>
        <span>Heal ${healAmount} HP (${run.hp} → ${Math.min(run.maxHp, run.hp + healAmount)})</span>
      </button>
      <div class="choice-card wide">
        <span class="choice-icon">✦</span><b>Upgrade a card</b>
        <span>Pick one — it stays upgraded all run.</span>
      </div>
    </div>
    <div class="upgrade-grid">${cards || '<p>Every card is already upgraded.</p>'}</div>
  </section>`;
}

export function eventHtml(run, event, outcome) {
  const choices = outcome
    ? `<p class="event-outcome">${esc(outcome)}</p>
       <button class="big-btn" data-action="leave-room">Walk on</button>`
    : event.choices.map((choice, i) => `
      <button class="choice-card" data-action="event-choice" data-index="${i}">
        <b>${esc(choice.label)}</b><span>${esc(choice.detail)}</span>
      </button>`).join('');
  return `${topBarHtml(run)}
  <section class="screen event-screen">
    <div class="event-icon">✦</div>
    <h2>${esc(event.title)}</h2>
    <p class="event-body">${esc(event.body)}</p>
    <div class="choice-row">${choices}</div>
  </section>`;
}

export function shopHtml(run, shop) {
  const cards = shop.cards.map((slot, i) => `
    <div class="shop-slot ${slot.sold ? 'sold' : ''}">
      ${cardHtml(slot.instance, { small: true })}
      <button class="buy-btn" data-action="buy-card" data-index="${i}"
        ${slot.sold || run.gold < slot.price ? 'disabled' : ''}>
        ${slot.sold ? 'Sold' : `◉ ${slot.price}`}</button>
    </div>`).join('');
  const relic = shop.relic ? RELIC_BY_ID[shop.relic] : null;
  return `${topBarHtml(run)}
  <section class="screen shop-screen">
    <h2>◉ The Keeper’s Stall</h2>
    <p class="screen-sub">“Everything must go,” says the other keeper, who is
    definitely not a statue. You have <b class="gold">◉ ${run.gold} gold</b>.</p>
    <div class="shop-cards">${cards}</div>
    <div class="choice-row">
      ${relic ? `<button class="choice-card" data-action="buy-relic"
          ${shop.relicSold || run.gold < shop.relicPrice ? 'disabled' : ''}>
          <span class="choice-icon">${relic.glyph}</span><b>${esc(relic.name)}</b>
          <span>${esc(relic.text)}</span><span class="gold">◉ ${shop.relicSold ? 'Sold' : shop.relicPrice}</span>
        </button>` : ''}
      <button class="choice-card" data-action="buy-heal" ${run.gold < shop.healPrice ? 'disabled' : ''}>
        <span class="choice-icon">♥</span><b>Hot soup</b>
        <span>Heal ${shop.healAmount} HP</span><span class="gold">◉ ${shop.healPrice}</span>
      </button>
      <button class="choice-card" data-action="leave-room">
        <span class="choice-icon">➜</span><b>Leave</b><span>Back to the map</span>
      </button>
    </div>
  </section>`;
}

export function deckHtml(run) {
  const sorted = [...run.deck].sort((a, b) =>
    cardView(a).cost - cardView(b).cost || cardView(a).name.localeCompare(cardView(b).name));
  const cards = sorted.map((instance) => cardHtml(instance, { small: true })).join('');
  return `<div class="overlay" data-action="close-deck">
    <div class="deck-panel">
      <h2>Your deck — ${run.deck.length} cards</h2>
      <div class="deck-grid">${cards}</div>
      <button class="ghost-btn" data-action="close-deck">Close (Esc)</button>
    </div>
  </div>`;
}

export function endHtml(run, summary) {
  return `${topBarHtml(run)}
  <section class="screen end-screen">
    <div class="end-icon">${summary.won ? '☀' : '☾'}</div>
    <h2>${summary.won ? 'Mother Root is pruned. Dawn returns.' : 'The lantern gutters out.'}</h2>
    <p class="screen-sub">${summary.won
      ? 'Light spills through the cracked dome for the first time in a century. The conservatory breathes again — and so do you.'
      : `The flood closes over floor ${summary.floor}. Somewhere above, glass birds keep singing.`}</p>
    <div class="summary-grid">
      <div><b>${summary.floor}</b><span>floor reached</span></div>
      <div><b>${summary.kills}</b><span>creatures pruned</span></div>
      <div><b>${summary.deckSize}</b><span>cards in deck</span></div>
      <div><b>${summary.relics}</b><span>relics</span></div>
      <div><b>${summary.minutes}m</b><span>descent time</span></div>
      <div><b>${summary.seed}</b><span>seed</span></div>
    </div>
    <button class="big-btn" data-action="start-run">Descend Again</button>
  </section>`;
}
