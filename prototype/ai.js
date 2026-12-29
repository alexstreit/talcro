// Talcro test slice: computer lords. They use the same rules as the player and
// read only public information about other lords.

import {
  RULES, stateIndex, fleetStrength, publicStrength, demandFor, recallDemand,
  punitiveStrength, addPact, pactPartners, defenceBonus, researchCost, production,
} from './engine.js';

// A temperament is three numbers fed to one shared routine.
//   risk    how much chance of being caught or beaten it accepts
//   loyalty how much it values its standing with the empire
//   honour  how reliably it keeps a pact
export const TEMPERAMENTS = {
  courtier: { label: 'Courtier', risk: 0.1, loyalty: 1.0, honour: 0.9 },
  weathervane: { label: 'Weathervane', risk: 0.5, loyalty: 0.5, honour: 0.4 },
  schemer: { label: 'Schemer', risk: 0.8, loyalty: 0.15, honour: 0.8 },
};

const RELIC_VALUE = 15; // goods a relic is reckoned to be worth

function traits(lord) {
  const T = TEMPERAMENTS[lord.temperament];
  return {
    ...T,
    faithful: T.loyalty >= 0.9, // never defies, never conceals, refuses pacts
    defyRatio: 1.55 - 0.5 * T.risk, // fleet advantage needed to defy alone
    researchTolerance: T.risk * 0.32, // audit chance it will research under
    councilPush: Math.max(-3, Math.min(3, Math.round((T.loyalty - 0.55) * 3))),
    standingValue: 6 * T.loyalty, // goods one point of standing is worth
    warMargin: 1.35 - 0.3 * T.risk,
  };
}

function odds(g, me) {
  const p = punitiveStrength(g);
  return p <= 0 ? 99 : (fleetStrength(me, { includeHidden: true }) + RULES.worldDefence) / p;
}

// --- Pacts -----------------------------------------------------------------

function wantsPact(g, me) {
  const T = traits(me);
  if (T.faithful || g.collapsed || me.independent) return null;
  if (stateIndex(g.state) < 2) return null;
  if (odds(g, me) >= T.defyRatio) return null; // can manage alone
  if (T.risk < 0.7 && g.state.capacity > 1) return null;
  if (g.rng() > T.risk * 0.8) return null;
  const mine = pactPartners(g, me.id);
  const c = g.lords
    .filter((l) => l.alive && l.id !== me.id && !l.independent && l.standing <= 7 &&
      !(l.id in me.memory.untrusted) && !mine.includes(l.id))
    .sort((a, b) => a.standing - b.standing);
  return c.length ? c[0] : null;
}

// Would this computer lord accept a pact proposed by `from`?
export function aiAcceptsPact(g, me, from) {
  const T = traits(me);
  if (g.collapsed || me.independent) return false;
  if (T.faithful) { me.memory.suspects[from.id] = g.year; return false; }
  if (from.id in me.memory.untrusted) return false;
  if (stateIndex(g.state) < 2) return odds(g, me) >= T.defyRatio;
  return T.risk >= 0.7 || g.state.capacity <= 1 || odds(g, me) >= T.defyRatio - 0.2;
}

// Computer lords make their proposals. Returns the offers made to the human.
export function aiDealings(g) {
  const offers = [];
  for (const me of g.lords) {
    if (!me.alive || me.human) continue;
    const t = wantsPact(g, me);
    if (!t) continue;
    if (t.human) offers.push({ from: me.id });
    else if (aiAcceptsPact(g, t, me)) addPact(g, me.id, t.id);
  }
  return offers;
}

// --- The yearly decision -----------------------------------------------------

export function aiDecide(g, me) {
  const T = traits(me);
  const st = g.state;
  const p = st.audit;
  const pre = !g.collapsed && !me.independent;
  const d = {
    declared: 1, pay: 0, hide: 0, yieldRecall: true, council: 0, build: 0,
    research: false, cannibalise: 0, dismantle: 0, denounce: null, attack: null,
  };
  const full = demandFor(g, me, 1);
  let relics = me.relics;
  let parts = me.parts;

  // Defy?
  let defy = false;
  if (pre && !T.faithful && full > 0) {
    const r = odds(g, me);
    if (me.liable) defy = true; // already marked; paying buys nothing
    else if (r >= T.defyRatio && st.rate >= 0.3) defy = true;
    else {
      const partners = pactPartners(g, me.id).map((id) => g.lords[id])
        .filter((l) => !(l.id in me.memory.untrusted));
      if (partners.length) {
        const mine = fleetStrength(me, { includeHidden: true });
        const weaker = partners.filter((l) => publicStrength(l) < mine).length;
        if (weaker >= st.capacity) defy = true; // someone else takes the blow
        else if (g.rng() < T.honour && r >= 0.9) defy = true;
      }
    }
  }

  // Relic work: keep relics supplied, or turn them into knowledge.
  if (relics - parts >= 2 || (parts === 0 && relics >= 2)) {
    if (me.research < RULES.maxResearch && T.risk >= 0.7 && (me.independent || p.research <= T.researchTolerance)) {
      d.dismantle = 1; relics -= 1;
    } else {
      d.cannibalise = 1; relics -= 1; parts += 3;
    }
  }

  if (defy) {
    d.pay = 0;
    d.yieldRecall = false;
  } else if (pre) {
    // Under-report production if the odds favour it.
    if (!T.faithful && T.risk > p.production * 1.5) {
      const saved = full - demandFor(g, me, 0.5);
      const gain = (1 - p.production) * saved - p.production * (2 * saved + 3 * T.standingValue);
      if (gain > 0) d.declared = 0.5;
    }
    const demand = demandFor(g, me, d.declared);
    // Pay in full, or skim once the empire is half blind and standing matters little.
    d.pay = T.loyalty < 0.3 && stateIndex(st) >= 2 ? Math.ceil(demand / 2) : demand;
    d.pay = Math.min(d.pay, me.goods);
    // Hide relics from a recall.
    if (g.recall && relics > 0 && !T.faithful && T.risk > p.relics) {
      const asked = recallDemand(relics);
      const lossIfHidden = p.relics * (relics * RELIC_VALUE + 3 * T.standingValue);
      const lossIfYield = asked * RELIC_VALUE - 2 * T.standingValue;
      if (lossIfHidden < lossIfYield) d.hide = relics;
    }
  }

  // Spend what is left: upkeep first, then council, research, ships.
  let spare = me.goods - d.pay - me.ships * RULES.shipUpkeep;
  if (!g.collapsed && T.councilPush !== 0) {
    let n = Math.min(Math.abs(T.councilPush), Math.floor((spare - 5) / RULES.pushCost));
    if (T.councilPush < 0 && me.independent) n = Math.min(n, 1);
    if (n > 0) { d.council = Math.sign(T.councilPush) * n; spare -= n * RULES.pushCost; }
  }
  const rc = researchCost(me, d.dismantle);
  if (me.research + d.dismantle < RULES.maxResearch && spare >= rc) {
    // Nobody audits an independent lord; the faithful wait for the empire to fall.
    const allowed = T.faithful ? g.collapsed : me.independent || p.research <= T.researchTolerance;
    if (allowed) { d.research = true; spare -= rc; }
  }
  d.build = Math.max(0, Math.floor(spare / (RULES.shipCost + RULES.shipUpkeep)));
  // While there is research still to do, keep the fleet small enough to pay for it.
  const wantsResearch = me.research + d.dismantle + (d.research ? 1 : 0) < RULES.maxResearch &&
    (T.faithful ? g.collapsed : me.independent || p.research <= T.researchTolerance);
  if (wantsResearch && (me.ships + d.build) * RULES.shipUpkeep > 0.45 * production(me)) {
    d.build = Math.max(0, Math.floor(0.45 * production(me) / RULES.shipUpkeep) - me.ships);
  }

  // Denounce: the faithful inform on lords they have reason to suspect.
  if (pre && T.faithful && stateIndex(st) <= 3) {
    const suspects = g.lords.filter((l) => l.alive && l.id !== me.id && !l.independent &&
      (me.memory.suspects[l.id] >= g.year - 1 || l.offenceYears.some((y) => y >= g.year - 2)));
    if (suspects.length && g.rng() < 0.6) {
      d.denounce = suspects[Math.floor(g.rng() * suspects.length)].id;
    }
  }

  // War.
  if (st.war && !defy) {
    const mine = (relics - d.hide) * RULES.relicStrength + (me.ships + d.build) * (1 + 0.25 * me.research);
    const partners = pactPartners(g, me.id);
    // Others' research is hidden; assume it matches my own.
    const guess = (l) => l.lastDeclaredRelics * RULES.relicStrength + l.ships * (1 + 0.25 * me.research) + defenceBonus(g, l);
    const targets = g.lords
      .filter((l) => l.alive && l.worlds > 1 && l.id !== me.id && !partners.includes(l.id))
      .filter((l) => g.collapsed || !T.faithful || l.independent || l.liable || l.standing <= 2)
      .sort((a, b) => guess(a) - guess(b));
    if (targets.length && mine >= guess(targets[0]) * T.warMargin) {
      d.attack = targets[0].id;
    }
  }
  return d;
}
