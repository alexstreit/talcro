// Talcro test slice: the playable page. The human is always lord 0.

import {
  STATES, RULES, newGame, beginYear, resolveYear, addPact, pactPartners, fleetStrength,
  publicStrength, demandFor, recallDemand, punitiveStrength, partsGrant, production,
  defenceBonus, researchCost, saveGame, restoreGame,
} from './engine.js';
import { aiDealings, aiDecide, aiAcceptsPact, TEMPERAMENTS } from './ai.js';

const HUMAN = 0;
const app = document.getElementById('app');
const $ = (id) => document.getElementById(id);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const pct = (x) => Math.round(x * 100) + '%';
const num = (x) => (Math.round(x * 10) / 10).toString();

let g, offers, proposed, form, confirmNew = false;
const me = () => g.lords[HUMAN];

function defaults() {
  const m = me();
  return {
    pay: Math.min(demandFor(g, m, 1), m.goods), declared: 1, hide: 0, yieldRecall: true,
    council: 0, research: false, dismantle: false, cannibalise: 0, build: 0, denounce: '', attack: '',
  };
}
function startYear() {
  beginYear(g);
  offers = aiDealings(g);
  proposed = [];
  form = defaults();
}
function startGame() {
  g = newGame({ seed: Math.floor(Math.random() * 1e9), humanIndex: HUMAN });
  startYear();
}

// Everything the page shows that follows from the current choices.
function compute() {
  const m = me();
  const pre = !g.collapsed && !m.independent;
  const cann = clamp(form.cannibalise | 0, 0, m.relics);
  const dism = form.dismantle && m.relics - cann > 0 && m.research < RULES.maxResearch ? 1 : 0;
  const relics = m.relics - cann - dism;
  const hide = pre ? clamp(form.hide | 0, 0, relics) : 0;
  const declared = pre ? form.declared : 1;
  const demand = demandFor(g, m, declared);
  const trueDemand = demandFor(g, m, 1);
  const pay = clamp(form.pay | 0, 0, Math.min(demand, m.goods));
  const council = g.collapsed ? 0 : clamp(form.council | 0, -RULES.maxPushes, RULES.maxPushes);
  const rc = researchCost(m, dism);
  const research = form.research && m.research + dism < RULES.maxResearch;
  const build = Math.max(0, form.build | 0);
  const spend = pay + Math.abs(council) * RULES.pushCost + (research ? rc : 0) + build * RULES.shipCost;
  const upkeep = (m.ships + build) * RULES.shipUpkeep;
  const asked = g.recall && pre ? recallDemand(relics - hide) : 0;
  const yielded = asked && form.yieldRecall ? asked : 0;
  const defy = pre && ((demand > 0 && pay < demand / 2) || (asked > 0 && !form.yieldRecall));
  const level = m.research + dism + (research ? 1 : 0);
  const fleet = (relics - hide - yielded) * RULES.relicStrength + (m.ships + build) * (1 + 0.25 * level);
  return {
    m, pre, cann, dism, relics, hide, declared, demand, trueDemand, pay, council, rc, research, build,
    spend, upkeep, asked, yielded, defy, level, fleet,
    left: m.goods - spend - upkeep,
    partsHave: m.parts + 3 * cann, partsNeed: relics - yielded,
  };
}

// --- Rendering ---------------------------------------------------------------

function trackHtml() {
  const bands = STATES.slice(0, 5).map((s, i) => {
    const top = i === 0 ? 100 : STATES[i - 1].min - 1;
    const w = top - s.min + 1;
    return `<div class="band${s === g.state ? ' now' : ''}" style="flex:${w}">${s.name}</div>`;
  }).join('');
  const st = g.state;
  const cap = st.capacity === Infinity ? 'every defier' : st.capacity === 0 ? 'no one' : st.capacity === 1 ? '1 lord' : st.capacity + ' lords';
  const recalls = RULES.recallAt.filter((t) => !g.recalled[t]);
  const facts = g.collapsed ? `
      <div class="fact"><b>None</b><span>tribute, parts, audits or punishment</span></div>
      <div class="fact"><b>Open</b><span>war between lords</span></div>
      <div class="fact"><b>${RULES.yearsAfterCollapse - 1 - g.yearsAfter}</b><span>years left after this one</span></div>` : `
      <div class="fact"><b>${pct(st.rate)}</b><span>tribute, of declared production</span></div>
      <div class="fact"><b>${num(punitiveStrength(g))}</b><span>punitive fleet strength</span></div>
      <div class="fact"><b>${cap}</b><span>can be punished this year</span></div>
      <div class="fact"><b>${pct(st.audit.relics)} · ${pct(st.audit.production)} · ${pct(st.audit.research)}</b><span>audit catches hidden relics · false returns · research</span></div>
      <div class="fact"><b>${st.war ? 'Unpoliced' : 'Forbidden'}</b><span>war between lords</span></div>
      <div class="fact"><b>${recalls.length ? 'Below ' + recalls.join(' and ') : 'None left'}</b><span>relic recalls still to come</span></div>`;
  return `
  <section class="panel">
    <div class="trackwrap">
      <div class="pointer" style="left:${100 - g.strength}%">${g.collapsed ? 'Collapsed' : 'Imperial strength ' + g.strength}</div>
      <div class="track">${bands}</div>
    </div>
    <div class="scale"><span>100</span><span>80</span><span>60</span><span>40</span><span>20</span><span>0</span></div>
    <div class="facts">${facts}</div>
  </section>`;
}

function lordsHtml(reveal = false) {
  const partners = pactPartners(g, HUMAN);
  const rows = g.lords.map((l) => {
    const you = l.id === HUMAN;
    const pills = [];
    if (reveal && !you) pills.push(`<span class="pill">${TEMPERAMENTS[l.temperament].label}</span>`);
    if (g.mandate === l.id) pills.push('<span class="pill good">Holds the Mandate</span>');
    if (l.independent) pills.push('<span class="pill warn">Independent</span>');
    if (l.liable) pills.push('<span class="pill bad">Marked for punishment</span>');
    if (!g.collapsed && !l.independent && l.standing >= RULES.protectedStanding) pills.push('<span class="pill good">Imperial protection</span>');
    if (l.offenceYears.length) pills.push(`<span class="pill">Offence, year ${l.offenceYears[l.offenceYears.length - 1]}</span>`);
    if (partners.includes(l.id)) pills.push('<span class="pill warn">Pact with you</span>');
    const standing = l.independent || g.collapsed ? '–' : `<span class="bar"><i style="width:${l.standing * 10}%"></i></span>${l.standing}`;
    return `<tr class="${you ? 'you' : ''}">
      <td>${l.name}${you ? ' (you)' : ''}</td><td>${l.worlds}</td><td>${standing}</td>
      <td>${l.lastDeclaredRelics}</td><td>${l.ships}</td><td>${num(publicStrength(l))}</td><td>${pills.join('')}</td></tr>`;
  }).join('');
  return `
  <section class="panel">
    <h2>The lords</h2>
    <div class="scroll"><table>
      <thead><tr><th>Lord</th><th>Worlds</th><th>Standing</th><th>Declared relics</th><th>Ships</th><th>Visible fleet</th><th>Known</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    <p class="small muted">This is what every lord can see. Hidden relics, research, stores and council votes are not shown.</p>
  </section>`;
}

function chronicleHtml() {
  const years = [];
  for (let y = g.year; y >= 1 && years.length < 40; y--) {
    const items = g.chronicle.filter((c) => c.year === y && (c.to === null || c.to === HUMAN));
    if (!items.length) continue;
    years.push(`<div><h3>Year ${y}</h3><ul>${items.map((c) =>
      `<li class="k-${c.kind}${c.to !== null ? ' private' : ''}">${c.text}${c.to !== null ? ' <span class="small">(known only to you)</span>' : ''}</li>`).join('')}</ul></div>`);
  }
  return `<section class="panel"><h2>Chronicle</h2><div class="chron">${years.join('')}</div></section>`;
}

function holdingsHtml() {
  const m = me();
  return `
  <section class="panel">
    <h2>Your holdings</h2>
    <div class="facts">
      <div class="fact"><b>${m.goods}</b><span>goods, after this year's ${production(m)} produced</span></div>
      <div class="fact"><b>${m.parts}</b><span>imperial parts, after ${partsGrant(g, m)} granted</span></div>
      <div class="fact"><b>${m.relics}</b><span>relic ships, strength ${RULES.relicStrength} each</span></div>
      <div class="fact"><b>${m.ships}</b><span>ordinary ships, strength ${num(1 + 0.25 * m.research)} each</span></div>
      <div class="fact"><b>${m.research} of ${RULES.maxResearch}</b><span>forbidden research level</span></div>
      <div class="fact"><b>${num(fleetStrength(m, { includeHidden: true }))}</b><span>true fleet strength</span></div>
    </div>
    ${m.liable ? '<p class="small" style="color:var(--bad)">You are marked for punishment. A punitive fleet will come when the empire can spare one, whatever you pay.</p>' : ''}
  </section>`;
}

function options(list, sel) {
  return list.map(([v, t]) => `<option value="${v}"${String(v) === String(sel) ? ' selected' : ''}>${t}</option>`).join('');
}

function decisionsHtml() {
  const m = me();
  const st = g.state;
  const pre = !g.collapsed && !m.independent;
  const others = g.lords.filter((l) => l.id !== HUMAN);
  const partners = pactPartners(g, HUMAN);
  const row = (id, label, ctl, extra = '') =>
    `<div class="row"><label for="${id}">${label}</label><div class="ctl">${ctl}</div><div class="hint" id="h-${id}"></div>${extra}</div>`;
  let h = '';

  for (const o of offers) {
    const from = g.lords[o.from];
    h += `<div class="offer"><span><b>${from.name}</b> proposes a pact: you both defy the empire this year.</span>
      <button class="mini" data-act="accept" data-id="${from.id}">Accept</button>
      <button class="mini" data-act="refuse" data-id="${from.id}">Refuse</button></div>`;
  }

  if (pre) {
    h += row('pay', 'Tribute',
      `<input type="range" id="pay" min="0" max="${demandFor(g, m, form.declared)}" value="${form.pay}">
       <button class="mini" data-act="payfull">Full</button><button class="mini" data-act="payhalf">Half</button><button class="mini" data-act="paynone">None</button>`);
    h += row('declared', 'Declared production',
      `<select id="declared">${options([[1, 'Honest'], [0.9, '90%'], [0.8, '80%'], [0.7, '70%'], [0.6, '60%'], [0.5, '50%']], form.declared)}</select>`);
    h += row('hide', 'Hide relic ships', `<input type="number" id="hide" min="0" max="${m.relics}" value="${form.hide}">`);
    if (g.recall) {
      h += row('yieldRecall', 'Relic recall',
        `<select id="yieldRecall">${options([['yes', 'Yield what is asked'], ['no', 'Refuse']], form.yieldRecall ? 'yes' : 'no')}</select>`);
    }
  }
  if (!g.collapsed) {
    h += row('council', 'Council',
      `<select id="council">${options([[3, 'Support, 3 pushes'], [2, 'Support, 2 pushes'], [1, 'Support, 1 push'], [0, 'Stay out'], [-1, 'Undermine, 1 push'], [-2, 'Undermine, 2 pushes'], [-3, 'Undermine, 3 pushes']], form.council)}</select>`);
  }
  if (m.research < RULES.maxResearch) {
    h += row('research', 'Forbidden research',
      `<label><input type="checkbox" id="research"${form.research ? ' checked' : ''}> Fund a level</label>
       <label><input type="checkbox" id="dismantle"${form.dismantle ? ' checked' : ''}${m.relics ? '' : ' disabled'}> Dismantle a relic for a level</label>`);
  }
  h += row('cannibalise', 'Cannibalise relics', `<input type="number" id="cannibalise" min="0" max="${m.relics}" value="${form.cannibalise}">`);
  h += row('build', 'Build ships', `<input type="number" id="build" min="0" max="20" value="${form.build}">`);
  if (pre && (st.audit.relics || st.audit.production || st.audit.research)) {
    h += row('denounce', 'Denounce',
      `<select id="denounce">${options([['', 'No one'], ...others.filter((l) => !l.independent).map((l) => [l.id, l.name])], form.denounce)}</select>`);
  }
  if (pre) {
    const btns = others.filter((l) => !l.independent).map((l) =>
      partners.includes(l.id) ? `<span class="pill warn">Pact with ${l.name}</span>`
        : `<button class="mini" data-act="propose" data-id="${l.id}"${proposed.includes(l.id) || offers.some((o) => o.from === l.id) ? ' disabled' : ''}>Propose to ${l.name}</button>`).join('');
    h += `<div class="row"><div class="lab">Pact to defy</div><div class="ctl">${btns || '<span class="muted">No one to ask</span>'}</div>
      <div class="hint">Both of you withhold tribute this year. Nothing holds either of you to it.</div></div>`;
  }
  if (st.war) {
    h += row('attack', 'Attack',
      `<select id="attack">${options([['', 'No one'], ...others.filter((l) => l.worlds > 1).map((l) => [l.id, l.name])], form.attack)}</select>`);
  }

  return `
  <section class="panel" id="decisions">
    <h2>Your decisions for year ${g.year}</h2>
    <div>${h}</div>
    <div class="budget" id="budget"></div>
    <div class="endbar"><span class="small" id="endnote"></span><button class="primary" id="end" data-act="end">End year ${g.year}</button></div>
  </section>`;
}

function setHint(id, text, tone = '') {
  const el = $('h-' + id);
  if (el) { el.textContent = text; el.className = 'hint' + (tone ? ' ' + tone : ''); }
}

// Update the hints and the budget without rebuilding the controls.
function refresh() {
  if (g.over) return;
  const c = compute();
  const m = c.m, st = g.state, p = st.audit;
  const pay = $('pay');
  if (pay) {
    pay.max = c.demand;
    pay.value = c.pay;
    const mine = `Your fleet would meet it with ${num(c.fleet)} plus ${RULES.worldDefence} for your defences.`;
    if (c.demand === 0) setHint('pay', 'Nothing is owed.');
    else if (c.pay >= c.demand) setHint('pay', `Paying ${c.pay} of ${c.demand}. Paid in full${m.standing < RULES.payStandingCap ? ': standing +1.' : '. Tribute alone lifts standing no higher than ' + RULES.payStandingCap + '.'}`, 'good');
    else if (c.pay >= c.demand / 2) setHint('pay', `Paying ${c.pay} of ${c.demand}. Short: standing −1.`, 'warn');
    else setHint('pay', `Paying ${c.pay} of ${c.demand}. Under half is defiance: standing −2, and a punitive fleet of ${num(punitiveStrength(g))} comes if the empire can spare it. ${mine}`, 'bad');
  }
  if (c.declared < 1) setHint('declared', `Tribute falls from ${c.trueDemand} to ${c.demand}. ${pct(p.production)} chance the auditors notice: you would forfeit ${2 * (c.trueDemand - c.demand)} goods and 3 standing.`, p.production >= 0.3 ? 'bad' : 'warn');
  else setHint('declared', `Auditors catch false returns ${pct(p.production)} of the time this year.`);
  setHint('hide', c.hide
    ? `${pct(p.relics)} chance they are found and confiscated, with 3 standing lost. Hidden relics cannot fight this year.`
    : `Hidden relics are not counted in a recall. Auditors find them ${pct(p.relics)} of the time this year.`, c.hide && p.relics >= 0.3 ? 'bad' : c.hide ? 'warn' : '');
  if ($('yieldRecall')) {
    if (!c.asked) setHint('yieldRecall', 'You have no declared relics, so nothing is asked of you.');
    else if (form.yieldRecall) setHint('yieldRecall', `The empire takes ${c.asked} relic ship${c.asked > 1 ? 's' : ''}. Standing +2.`, 'warn');
    else setHint('yieldRecall', `Refusing is defiance. A punitive fleet of ${num(punitiveStrength(g))} comes if the empire can spare it.`, 'bad');
  }
  if ($('council')) {
    setHint('council', c.council === 0 ? `Each push costs ${RULES.pushCost} goods and moves imperial strength by 1. Only the total is announced.`
      : `Costs ${Math.abs(c.council) * RULES.pushCost} goods. Nobody learns which way you pushed.`);
  }
  if ($('research')) {
    const watched = c.pre && p.research > 0;
    setHint('research', `A funded level costs ${c.rc} goods. Each level makes ordinary ships 25% stronger. ` +
      (watched ? `${pct(p.research)} chance of being caught in a year you gain a level.` : 'Nobody is watching you.'),
      (c.research || c.dismantle) && watched ? (p.research >= 0.3 ? 'bad' : 'warn') : '');
  }
  setHint('cannibalise', `Each scrapped relic yields 3 parts. You hold ${c.partsHave} parts for ${c.partsNeed} relic${c.partsNeed === 1 ? '' : 's'}; a relic left without one has a 50% chance of breaking down.`,
    c.partsHave < c.partsNeed ? 'warn' : '');
  setHint('build', `${RULES.shipCost} goods each, then ${RULES.shipUpkeep} a year in upkeep.`);
  if ($('denounce')) setHint('denounce', 'The lord is audited at double the usual odds. Standing +2 if something is found, −1 if not.');
  if ($('attack')) {
    const t = form.attack === '' ? null : g.lords[+form.attack];
    setHint('attack', t
      ? `Your whole fleet (${num(c.fleet)}) attacks. ${t.name} shows ${num(publicStrength(t))}, plus ${num(defenceBonus(g, t))} for defences${defenceBonus(g, t) > RULES.worldDefence ? ' and imperial help' : ''}. Their research is unknown.`
      : 'The winner of an attack takes a world. A captured world yields half. A lord\'s last world cannot be taken.');
  }
  const overspent = c.spend > m.goods;
  $('budget').innerHTML = `<span>Goods <b>${m.goods}</b></span><span>Committed <b>${c.spend}</b></span>
    <span>Ship upkeep <b>${c.upkeep}</b></span><span class="${c.left < 0 ? 'over' : ''}">Left over <b>${c.left}</b></span>
    <span>Fleet this year <b>${num(c.fleet)}</b></span>`;
  $('end').disabled = overspent || offers.length > 0;
  $('endnote').textContent = offers.length ? 'Answer the pact offer first.'
    : overspent ? 'You have committed more goods than you hold.'
      : c.left < 0 ? `You cannot cover upkeep: ${Math.ceil(-c.left / RULES.shipUpkeep)} ships will be scrapped.` : '';
  $('endnote').className = 'small' + (overspent || c.left < 0 ? ' over' : '');
}

function resultHtml() {
  const rows = g.ranking.map((l, i) => `<tr class="${l.id === HUMAN ? 'you' : ''}"><td>${i + 1}. ${l.name}${l.id === HUMAN ? ' (you)' : ''}</td>
    <td>${l.worlds}</td><td>${num(fleetStrength(l, { includeHidden: true }))}</td><td>${l.research}</td>
    <td>${l.id === HUMAN ? 'You' : TEMPERAMENTS[l.temperament].label}${l.independent ? ', independent' : ''}${g.mandate === l.id ? ', held the Mandate' : ''}</td></tr>`).join('');
  const won = g.ranking[0].id === HUMAN;
  return `
  <section class="panel result">
    <h2>${won ? 'You hold the sector.' : g.ranking[0].name + ' holds the sector.'}</h2>
    <p>The empire collapsed in year ${g.collapseYear}. The game ended in year ${g.year}. Most worlds wins, with fleet strength breaking ties.</p>
    <div class="scroll"><table><thead><tr><th>Lord</th><th>Worlds</th><th>Fleet</th><th>Research</th><th>Who they were</th></tr></thead><tbody>${rows}</tbody></table></div>
    <div class="endbar"><button class="primary" data-act="new">Play again</button></div>
  </section>`;
}

const RULES_TEXT = `
  <details class="panel"><summary>How to play</summary>
  <p>You are one of four lords under a failing empire. Each year the empire weakens, asks for more tribute, and is less able to see or punish what you do. When its strength reaches zero it collapses; the game runs ${RULES.yearsAfterCollapse} more years and the lord holding the most worlds wins.</p>
  <ul>
    <li><b>Standing</b> earns imperial parts each year (which relic ships need), imperial help in defending your worlds at ${RULES.protectedStanding} or more, and the Mandate at the collapse: the lord with the highest standing, if ${RULES.mandateStanding} or more, inherits ${RULES.mandateRelics} relic ships. Tribute alone raises standing only to ${RULES.payStandingCap}; yielding relics to a recall or a denunciation that is borne out raises it further.</li>
    <li><b>Relic ships</b> are strong and cannot be built. Each needs a part every year or it may break down. You can cannibalise one for parts or dismantle one for research.</li>
    <li><b>Forbidden research</b> makes ordinary ships stronger. Auditors may catch it in a year you gain a level.</li>
    <li><b>Defiance</b> is paying under half the tribute or refusing a recall. The empire sends a punitive fleet if it can spare one, going for the weakest fleets first. Lose and you forfeit a world and half your fleet. Win and you are independent: no tribute, no parts, no protection.</li>
    <li><b>The council</b> lets every lord secretly push imperial strength up or down. Support can undo at most half a year's decline.</li>
    <li>The three other lords each have a temperament you are not told. They play by the same rules and see only the public table.</li>
  </ul></details>`;

function render() {
  const head = `<header><h1>Talcro</h1><span class="year">Test slice · year ${g.year}${g.collapsed ? ' · after the collapse' : ''}</span>
    <span class="spacer"></span><button class="mini" data-act="new">${confirmNew ? 'Click again to abandon this game' : 'New game'}</button></header>`;
  app.innerHTML = head + trackHtml() + (g.over ? resultHtml() : '') + `
    <div class="cols">
      <div class="stack">${lordsHtml(g.over)}${chronicleHtml()}</div>
      <div class="stack">${g.over ? '' : holdingsHtml() + decisionsHtml()}${RULES_TEXT}</div>
    </div>`;
  refresh();
}

// --- Events ------------------------------------------------------------------

function endYear() {
  const c = compute();
  const decisions = {};
  for (const l of g.lords) if (l.alive && !l.human) decisions[l.id] = aiDecide(g, l);
  decisions[HUMAN] = {
    declared: c.declared, pay: c.pay, hide: c.hide, yieldRecall: form.yieldRecall, council: c.council,
    build: c.build, research: c.research, cannibalise: c.cann, dismantle: c.dism,
    denounce: form.denounce === '' ? null : +form.denounce,
    attack: form.attack === '' ? null : +form.attack,
  };
  resolveYear(g, decisions);
  if (!g.over) startYear();
  render();
  window.scrollTo({ top: 0 });
}

app.addEventListener('input', (e) => {
  const t = e.target;
  if (!t.id || !(t.id in form)) return;
  if (t.type === 'checkbox') form[t.id] = t.checked;
  else if (t.id === 'yieldRecall') form.yieldRecall = t.value === 'yes';
  else if (t.id === 'denounce' || t.id === 'attack') form[t.id] = t.value;
  else form[t.id] = +t.value || 0;
  if (t.id === 'declared') form.pay = Math.min(demandFor(g, me(), form.declared), me().goods);
  refresh();
});

app.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-act]');
  if (!b) return;
  const act = b.dataset.act;
  const id = +b.dataset.id;
  if (act !== 'new') confirmNew = false;
  if (act === 'new') {
    if (!g.over && !confirmNew) { confirmNew = true; render(); return; }
    confirmNew = false; startGame(); render();
  } else if (act === 'end') {
    endYear();
  } else if (act === 'payfull' || act === 'payhalf' || act === 'paynone') {
    const d = demandFor(g, me(), form.declared);
    form.pay = Math.min(me().goods, act === 'payfull' ? d : act === 'payhalf' ? Math.ceil(d / 2) : 0);
    refresh();
  } else if (act === 'accept' || act === 'refuse') {
    offers = offers.filter((o) => o.from !== id);
    if (act === 'accept') addPact(g, id, HUMAN);
    render();
  } else if (act === 'propose') {
    proposed.push(id);
    const other = g.lords[id];
    if (aiAcceptsPact(g, other, me())) addPact(g, HUMAN, id);
    else g.chronicle.push({ year: g.year, kind: 'pact', text: `${other.name} refused your pact.`, to: HUMAN });
    render();
  }
});

// Keep the game across reloads of the page.
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ game: saveGame(g), offers, proposed, form }));
function boot(data) {
  try {
    if (data && data.game) {
      g = restoreGame(data.game); offers = data.offers || []; proposed = data.proposed || []; form = data.form || defaults();
    } else startGame();
  } catch { startGame(); }
  render();
}
if (hot?.ready) hot.ready(boot); else boot(hot?.data ?? {});
