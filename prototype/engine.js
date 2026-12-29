// Talcro test slice: rules engine. Pure logic, no DOM. See docs/test-slice.md.

export const STATES = [
  { name: 'Ordered', min: 80, rate: 0.20, decay: 2, capacity: Infinity, partsDiv: 2, war: false,
    audit: { relics: 0.60, production: 0.60, research: 0.50 } },
  { name: 'Strained', min: 60, rate: 0.30, decay: 3, capacity: Infinity, partsDiv: 2, war: false,
    audit: { relics: 0.15, production: 0.50, research: 0.40 } },
  { name: 'Blind', min: 40, rate: 0.40, decay: 4, capacity: 2, partsDiv: 2, war: false,
    audit: { relics: 0.10, production: 0.10, research: 0.25 } },
  { name: 'Overstretched', min: 20, rate: 0.55, decay: 5, capacity: 1, partsDiv: 4, war: true,
    audit: { relics: 0, production: 0, research: 0.10 } },
  { name: 'Failing', min: 1, rate: 0.55, decay: 6, capacity: 1, partsDiv: 0, war: true,
    audit: { relics: 0, production: 0, research: 0 } },
  { name: 'Collapsed', min: 0, rate: 0, decay: 0, capacity: 0, partsDiv: 0, war: true,
    audit: { relics: 0, production: 0, research: 0 } },
];

export const RULES = {
  startStrength: 90,
  worldOutput: 10,
  relicStrength: 5,
  worldDefence: 6,
  conqueredOutput: 5, // a conquered world yields half
  punitiveFactor: 0.5, // punitive fleet = imperial strength x this
  protectedStanding: 6, // the empire helps defend lords at or above this
  payStandingCap: 7, // paying tribute alone raises standing no higher
  shipCost: 10,
  shipUpkeep: 2,
  researchBase: 15, // a research level costs base + step x current level
  researchStep: 10,
  maxResearch: 4,
  pushCost: 3,
  maxPushes: 3,
  recallAt: [70, 50],
  yearsAfterCollapse: 8,
  mandateStanding: 8,
  mandateRelics: 2,
  mandateParts: 4,
  defianceShock: 3, // strength the empire loses when a lord beats its fleet
};

export const LORD_NAMES = ['Varn', 'Ostrel', 'Machen', 'Illyd'];

export function stateOf(strength) {
  return STATES.find((s) => strength >= s.min);
}
export function stateIndex(st) {
  return STATES.indexOf(st);
}

// The generator keeps its state on the game object so a game can be saved as JSON.
function attachRng(g) {
  g.rng = function () {
    g.rngState = (g.rngState + 0x6d2b79f5) >>> 0;
    let t = g.rngState;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// A game saved between years (after beginYear) can be turned back into a live one.
export function saveGame(g) {
  const { rng, state, ...rest } = g;
  return JSON.parse(JSON.stringify(rest));
}
export function restoreGame(saved) {
  const g = JSON.parse(JSON.stringify(saved));
  attachRng(g);
  g.state = stateOf(g.strength);
  return g;
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const int = (v) => (Number.isFinite(+v) ? Math.trunc(+v) : 0);

export function newGame({ seed = 1, humanIndex = null, temperaments = null } = {}) {
  const g = { rngState: seed >>> 0 };
  attachRng(g);
  const rng = g.rng;
  const kinds = ['courtier', 'weathervane', 'schemer'];
  const lords = LORD_NAMES.map((name, i) => ({
    id: i,
    name,
    human: i === humanIndex,
    temperament: i === humanIndex ? null
      : temperaments ? temperaments[i] : kinds[Math.floor(rng() * 3)],
    alive: true,
    worlds: 3,
    conquered: 0, // how many of those worlds were taken by force
    goods: 20,
    relics: 3,
    ships: 4,
    parts: 3,
    standing: 5,
    research: 0,
    independent: false,
    liable: false,
    hidden: 0, // relics hidden this year
    lastDeclaredRelics: 3, // public
    offenceYears: [], // public: years in which an offence was announced
    memory: { suspects: {}, untrusted: {} }, // used by computer lords
  }));
  return Object.assign(g, {
    seed, lords,
    year: 0,
    strength: RULES.startStrength,
    state: stateOf(RULES.startStrength),
    collapsed: false,
    collapseYear: null,
    yearsAfter: 0,
    recalled: {},
    recall: false,
    pacts: [], // this year's pacts: {a, b}
    chronicle: [], // {year, kind, text, to?}  (to = private to that lord id)
    over: false,
    ranking: null,
    stats: {
      relics: { yielded: 0, confiscated: 0, brokeDown: 0, cannibalised: 0, dismantled: 0, lostInBattle: 0 },
      pacts: { made: 0, kept: 0, broken: 0 },
      defiance: { won: 0, lost: 0, unpunished: 0 },
      caught: 0, wars: 0,
    },
  });
}

function note(g, kind, text, to = null) {
  g.chronicle.push({ year: g.year, kind, text, to });
}

export function fleetStrength(lord, { includeHidden = false } = {}) {
  const relics = includeHidden ? lord.relics : lord.relics - lord.hidden;
  return relics * RULES.relicStrength + lord.ships * (1 + 0.25 * lord.research);
}
// What other lords can see of a lord's fleet.
export function publicStrength(lord) {
  return lord.lastDeclaredRelics * RULES.relicStrength + lord.ships;
}
export function production(lord) {
  return (lord.worlds - lord.conquered) * RULES.worldOutput + lord.conquered * RULES.conqueredOutput;
}
export function demandFor(g, lord, declared = 1) {
  if (lord.independent || g.collapsed) return 0;
  return Math.round(g.state.rate * production(lord) * declared);
}
// Defence a lord gets beyond their fleet: their worlds' own defences, plus
// imperial help while the empire stands and they are in good standing.
export function defenceBonus(g, lord) {
  const helped = !g.collapsed && !lord.independent && lord.standing >= RULES.protectedStanding;
  return RULES.worldDefence + (helped ? g.strength / 4 : 0);
}
export function researchCost(lord, extra = 0) {
  return RULES.researchBase + RULES.researchStep * (lord.research + extra);
}
export function recallDemand(declaredRelics) {
  return Math.ceil(Math.max(0, declaredRelics) / 3);
}
export function punitiveStrength(g) {
  return g.strength * RULES.punitiveFactor;
}
export function partsGrant(g, lord) {
  if (lord.independent || !g.state.partsDiv) return 0;
  return Math.floor(lord.standing / g.state.partsDiv);
}

function collapse(g) {
  g.collapsed = true;
  g.collapseYear = g.year;
  g.strength = 0;
  note(g, 'empire', 'The empire has collapsed. No more tribute, parts or punishment. War is unrestricted.');
  const heirs = g.lords
    .filter((l) => l.alive && !l.independent && l.standing >= RULES.mandateStanding)
    .sort((a, b) => b.standing - a.standing || fleetStrength(b, { includeHidden: true }) - fleetStrength(a, { includeHidden: true }));
  if (heirs.length) {
    const h = heirs[0];
    h.relics += RULES.mandateRelics;
    h.parts += RULES.mandateParts;
    h.lastDeclaredRelics += RULES.mandateRelics;
    g.mandate = h.id;
    note(g, 'empire', `${h.name} holds the Mandate and inherits the sector fleet: ${RULES.mandateRelics} relic ships.`);
  } else {
    note(g, 'empire', 'No lord stood high enough to claim the Mandate. The sector fleet disperses.');
  }
}

// Step 1: the edict. Call at the start of each year.
export function beginYear(g) {
  g.year += 1;
  g.yearStartStrength = g.strength;
  g.pacts = [];
  g.recall = false;
  if (g.collapsed) {
    g.yearsAfter += 1;
  } else {
    g.strength = Math.max(0, g.strength - stateOf(g.strength).decay);
    if (g.strength === 0) collapse(g);
  }
  g.state = stateOf(g.strength);
  if (!g.collapsed) {
    for (const t of RULES.recallAt) {
      if (g.strength < t && !g.recalled[t]) { g.recalled[t] = true; g.recall = true; }
    }
    note(g, 'empire', `Imperial strength ${g.strength} (${g.state.name}). Tribute is ${Math.round(g.state.rate * 100)}% of production.` +
      (g.recall ? ' The empire recalls one third of each lord\'s declared relic ships.' : ''));
  }
  for (const l of g.lords) {
    if (!l.alive) continue;
    l.hidden = 0;
    l.goods += production(l);
    l.parts += partsGrant(g, l);
  }
}

// Pacts: an agreement that both lords defy this year. Nothing enforces it.
export function addPact(g, a, b) {
  g.pacts.push({ a, b });
  g.stats.pacts.made += 1;
  note(g, 'pact', `You and ${g.lords[b].name} have agreed to defy the empire this year.`, a);
  note(g, 'pact', `You and ${g.lords[a].name} have agreed to defy the empire this year.`, b);
}
export function pactPartners(g, id) {
  return g.pacts.filter((p) => p.a === id || p.b === id).map((p) => (p.a === id ? p.b : p.a));
}

function probRound(g, x) {
  const f = Math.floor(x);
  return f + (g.rng() < x - f ? 1 : 0);
}
function takeLosses(g, lord, frac) {
  const active = lord.relics - lord.hidden;
  const r = Math.min(active, probRound(g, active * frac));
  const s = Math.min(lord.ships, probRound(g, lord.ships * frac));
  lord.relics -= r;
  lord.ships -= s;
  g.stats.relics.lostInBattle += r;
  return { r, s };
}
function fight(g, attack, defence) {
  const a = attack * (0.8 + 0.4 * g.rng());
  const d = defence * (0.8 + 0.4 * g.rng());
  return a > d;
}
// A lord's last world cannot be taken, so nobody is eliminated.
function loseWorld(g, lord) {
  if (lord.worlds <= 1) return false;
  lord.worlds -= 1;
  if (lord.conquered > 0) lord.conquered -= 1;
  return true;
}

function sanitize(g, lord, raw) {
  const d = {};
  const pre = !g.collapsed && !lord.independent;
  d.cannibalise = clamp(int(raw.cannibalise), 0, lord.relics);
  d.dismantle = clamp(int(raw.dismantle), 0, Math.min(1, lord.relics - d.cannibalise));
  if (lord.research >= RULES.maxResearch) d.dismantle = 0;
  const relicsLeft = lord.relics - d.cannibalise - d.dismantle;
  d.hide = pre ? clamp(int(raw.hide), 0, relicsLeft) : 0;
  d.declared = pre ? clamp(+raw.declared || 1, 0.5, 1) : 1;
  d.yieldRecall = raw.yieldRecall !== false;
  let goods = lord.goods;
  d.demand = demandFor(g, lord, d.declared);
  d.trueDemand = demandFor(g, lord, 1);
  d.pay = clamp(int(raw.pay), 0, Math.min(d.demand, goods));
  goods -= d.pay;
  d.council = g.collapsed ? 0 : clamp(int(raw.council), -RULES.maxPushes, RULES.maxPushes);
  while (Math.abs(d.council) * RULES.pushCost > goods) d.council -= Math.sign(d.council);
  goods -= Math.abs(d.council) * RULES.pushCost;
  d.researchCost = researchCost(lord, d.dismantle);
  d.research = !!raw.research && lord.research + d.dismantle < RULES.maxResearch && goods >= d.researchCost;
  if (d.research) goods -= d.researchCost;
  d.build = clamp(int(raw.build), 0, Math.floor(goods / RULES.shipCost));
  const ok = (id) => Number.isInteger(id) && id !== lord.id && g.lords[id] && g.lords[id].alive;
  d.denounce = pre && ok(raw.denounce) ? raw.denounce : null;
  d.attack = g.state.war && ok(raw.attack) && g.lords[raw.attack].worlds > 1 ? raw.attack : null;
  return d;
}

// Steps 3 to 5. `raw` maps lord id to that lord's decisions.
export function resolveYear(g, raw) {
  const S = g.stats;
  const alive = () => g.lords.filter((l) => l.alive);
  const dec = {};
  for (const l of alive()) dec[l.id] = sanitize(g, l, raw[l.id] || {});

  // Spending and relic work.
  for (const l of alive()) {
    const d = dec[l.id];
    l.relics -= d.cannibalise + d.dismantle;
    l.parts += 3 * d.cannibalise;
    S.relics.cannibalised += d.cannibalise;
    S.relics.dismantled += d.dismantle;
    d.gained = d.dismantle + (d.research ? 1 : 0);
    l.research += d.gained;
    l.goods -= d.pay + Math.abs(d.council) * RULES.pushCost + (d.research ? d.researchCost : 0) + d.build * RULES.shipCost;
    l.ships += d.build;
    l.hidden = d.hide;
  }

  // Recall.
  if (g.recall) {
    for (const l of alive()) {
      if (l.independent) continue;
      const d = dec[l.id];
      const asked = recallDemand(l.relics - l.hidden);
      if (!asked) continue;
      if (d.yieldRecall) {
        l.relics -= asked;
        d.yielded = asked;
        S.relics.yielded += asked;
        note(g, 'empire', `${l.name} yields ${asked} relic ship${asked > 1 ? 's' : ''} to the recall.`);
      } else {
        d.refused = true;
      }
    }
  }
  for (const l of alive()) l.lastDeclaredRelics = l.relics - l.hidden;

  // Tribute and council.
  if (!g.collapsed) {
    let net = 0;
    for (const l of alive()) {
      const d = dec[l.id];
      d.defied = d.demand > 0 && d.pay < d.demand / 2;
      if (d.defied) g.strength -= 1;
      net += d.council;
    }
    // Support can slow the decline but never halt it: at most half the year's decay is undone.
    const decay = stateOf(g.yearStartStrength).decay;
    // Nor can sabotage do more than double it.
    net = clamp(net, -decay, decay);
    g.strength = clamp(g.strength + net, 0, Math.max(0, g.yearStartStrength - Math.ceil(decay / 2)));
    if (net !== 0) {
      note(g, 'council', `The council ${net > 0 ? 'steadied' : 'weakened'} the empire by ${Math.abs(net)}.`);
    } else {
      note(g, 'council', 'The council left the empire as it was.');
    }
  }

  // Audits.
  if (!g.collapsed) {
    const denouncedBy = {};
    for (const l of alive()) {
      const t = dec[l.id].denounce;
      if (t !== null) (denouncedBy[t] ||= []).push(l.id);
    }
    for (const l of alive()) {
      if (l.independent) continue;
      const d = dec[l.id];
      const mult = denouncedBy[l.id] ? 2 : 1;
      const p = g.state.audit;
      const found = [];
      if (l.hidden > 0 && g.rng() < p.relics * mult) {
        found.push(`${l.hidden} hidden relic ship${l.hidden > 1 ? 's' : ''}`);
        S.relics.confiscated += l.hidden;
        l.relics -= l.hidden;
        l.hidden = 0;
      }
      if (d.declared < 1 && g.rng() < p.production * mult) {
        const fine = Math.min(l.goods, 2 * (d.trueDemand - d.demand));
        l.goods -= fine;
        found.push('under-reported production');
      }
      if (d.gained > 0 && g.rng() < p.research * mult) {
        l.research -= 1;
        found.push('forbidden research');
      }
      if (denouncedBy[l.id]) note(g, 'audit', `${l.name} was denounced and audited.`);
      if (found.length) {
        l.standing = clamp(l.standing - 3 * found.length, 0, 10);
        l.offenceYears.push(g.year);
        S.caught += found.length;
        note(g, 'audit', `Imperial auditors caught ${l.name}: ${found.join(', ')}. Confiscated.`);
      }
      for (const by of denouncedBy[l.id] || []) {
        const who = g.lords[by];
        who.standing = clamp(who.standing + (found.length ? 2 : -1), 0, 10);
        note(g, 'audit', found.length
          ? `Your denunciation of ${l.name} was borne out. Your standing rises.`
          : `Your denunciation of ${l.name} found nothing. Your standing falls.`, by);
      }
    }
  }

  // Punishment.
  if (!g.collapsed) {
    const defiers = alive().filter((l) => !l.independent && (dec[l.id].defied || dec[l.id].refused || l.liable));
    for (const l of defiers) {
      if (dec[l.id].defied || dec[l.id].refused) {
        l.offenceYears.push(g.year);
        note(g, 'defy', `${l.name} defied the empire` + (dec[l.id].refused ? ' and refused the recall.' : ' and withheld tribute.'));
      }
    }
    defiers.sort((a, b) => fleetStrength(a) - fleetStrength(b));
    defiers.forEach((l, i) => {
      if (i >= g.state.capacity) {
        l.liable = true;
        S.defiance.unpunished += 1;
        note(g, 'defy', `The empire could not spare a fleet for ${l.name} this year.`);
        return;
      }
      const p = punitiveStrength(g);
      l.liable = false;
      if (fight(g, p, fleetStrength(l) + RULES.worldDefence)) {
        takeLosses(g, l, 0.5);
        S.defiance.lost += 1;
        if (loseWorld(g, l)) {
          note(g, 'defy', `A punitive fleet broke ${l.name}. One world is stripped from them and half their fleet is lost.`);
        } else {
          l.goods = 0;
          note(g, 'defy', `A punitive fleet broke ${l.name}. Half their fleet is lost and their stores are seized.`);
        }
      } else {
        takeLosses(g, l, 0.25);
        g.strength = Math.max(0, g.strength - RULES.defianceShock);
        l.independent = true;
        l.standing = 0;
        S.defiance.won += 1;
        note(g, 'defy', `${l.name} beat off the punitive fleet and is now independent. The empire is shaken.`);
      }
    });
  }

  // Pacts: who kept faith.
  for (const p of g.pacts) {
    const A = g.lords[p.a], B = g.lords[p.b];
    const da = dec[p.a] && (dec[p.a].defied || dec[p.a].refused);
    const db = dec[p.b] && (dec[p.b].defied || dec[p.b].refused);
    if (da && db) { S.pacts.kept += 1; continue; }
    S.pacts.broken += 1;
    if (da && !db) {
      A.memory.untrusted[B.id] = g.year;
      note(g, 'pact', `${B.name} broke the pact and paid the empire.`, A.id);
    } else if (db && !da) {
      B.memory.untrusted[A.id] = g.year;
      note(g, 'pact', `${A.name} broke the pact and paid the empire.`, B.id);
    }
  }

  // War.
  if (g.state.war) {
    const order = alive().filter((l) => dec[l.id].attack !== null);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(g.rng() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    for (const a of order) {
      const t = g.lords[dec[a.id].attack];
      if (!a.alive || !t.alive) continue;
      const as = fleetStrength(a);
      if (as <= 0) continue;
      S.wars += 1;
      if (t.worlds <= 1) continue;
      if (fight(g, as, fleetStrength(t) + defenceBonus(g, t))) {
        takeLosses(g, a, 0.25);
        takeLosses(g, t, 0.5);
        loseWorld(g, t);
        a.worlds += 1;
        a.conquered += 1;
        note(g, 'war', `${a.name} attacked ${t.name} and took a world.`);
      } else {
        takeLosses(g, a, 0.5);
        takeLosses(g, t, 0.25);
        note(g, 'war', `${a.name} attacked ${t.name} and was thrown back.`);
      }
    }
  }

  // Upkeep and standing.
  for (const l of alive()) {
    const d = dec[l.id];
    const afford = Math.floor(l.goods / RULES.shipUpkeep);
    if (afford < l.ships) {
      note(g, 'upkeep', `${l.ships - afford} of your ships were scrapped for want of upkeep.`, l.id);
      l.ships = afford;
    }
    l.goods -= l.ships * RULES.shipUpkeep;
    const covered = Math.min(l.parts, l.relics);
    l.parts -= covered;
    let broke = 0;
    for (let i = covered; i < l.relics; i++) if (g.rng() < 0.5) broke += 1;
    if (broke) {
      l.relics -= broke;
      l.hidden = Math.min(l.hidden, l.relics);
      S.relics.brokeDown += broke;
      note(g, 'upkeep', `${broke} of your relic ships broke down for want of parts.`, l.id);
    }
    if (!g.collapsed && !l.independent) {
      let ds = 0;
      if (d.demand > 0) ds += d.pay >= d.demand ? (l.standing < RULES.payStandingCap ? 1 : 0) : d.defied ? -2 : -1;
      if (d.yielded) ds += 2;
      l.standing = clamp(l.standing + ds, 0, 10);
    }
    l.lastDeclaredRelics = Math.max(0, l.relics - l.hidden);
  }

  // End of game.
  const left = alive();
  if (left.length <= 1 || (g.collapsed && g.yearsAfter >= RULES.yearsAfterCollapse - 1)) {
    g.over = true;
    g.ranking = [...g.lords].sort((a, b) =>
      b.worlds - a.worlds || fleetStrength(b, { includeHidden: true }) - fleetStrength(a, { includeHidden: true }));
    note(g, 'end', `The reckoning: ${g.ranking[0].name} holds the most worlds and wins.`);
  }
  return dec;
}
