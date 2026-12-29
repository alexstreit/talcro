// Auto-play: all four lords are computer-run. Usage:
//   node prototype/autoplay.mjs [games=2000] [--trace seed]
import { newGame, beginYear, resolveYear } from './engine.js';
import { aiDealings, aiDecide, TEMPERAMENTS } from './ai.js';

export function playGame(seed, { trace = false } = {}) {
  const g = newGame({ seed });
  while (!g.over && g.year < 200) {
    beginYear(g);
    aiDealings(g);
    const decisions = {};
    for (const l of g.lords) if (l.alive) decisions[l.id] = aiDecide(g, l);
    resolveYear(g, decisions);
    if (trace) {
      const rows = g.lords.map((l) => `${l.name}(${l.temperament[0]}) w${l.worlds} r${l.relics} s${l.ships} g${l.goods} p${l.parts} st${l.standing} R${l.research}${l.independent ? ' IND' : ''}${l.alive ? '' : ' DEAD'}`);
      console.log(`\n== Year ${g.year}  strength ${g.strength} ${g.state.name}`);
      for (const c of g.chronicle.filter((c) => c.year === g.year && c.to === null)) console.log('  ' + c.text);
      console.log('  ' + rows.join(' | '));
    }
  }
  return g;
}

const args = process.argv.slice(2);
const ti = args.indexOf('--trace');
if (ti >= 0) {
  playGame(+args[ti + 1] || 1, { trace: true });
} else {
  const N = +args[0] || 2000;
  const kinds = Object.keys(TEMPERAMENTS);
  const seats = Object.fromEntries(kinds.map((k) => [k, 0]));
  const wins = Object.fromEntries(kinds.map((k) => [k, 0]));
  const indep = { ...seats }, dead = { ...seats }, mandate = { ...seats };
  const collapse = [];
  const tot = { relics: {}, pacts: {}, defiance: {}, caught: 0, wars: 0, idleRelics: 0, years: 0 };
  for (let s = 1; s <= N; s++) {
    const g = playGame(s);
    for (const l of g.lords) {
      seats[l.temperament]++;
      if (l.independent) indep[l.temperament]++;
      if (!l.alive) dead[l.temperament]++;
      tot.idleRelics += l.relics;
    }
    wins[g.ranking[0].temperament]++;
    if (g.mandate !== undefined) mandate[g.lords[g.mandate].temperament]++;
    collapse.push(g.collapseYear ?? g.year);
    tot.years += g.year;
    for (const k of ['relics', 'pacts', 'defiance']) for (const [a, b] of Object.entries(g.stats[k])) tot[k][a] = (tot[k][a] || 0) + b;
    tot.caught += g.stats.caught; tot.wars += g.stats.wars;
  }
  collapse.sort((a, b) => a - b);
  const pct = (a, b) => (b ? (100 * a / b).toFixed(1) + '%' : '-');
  const per = (x) => (x / N).toFixed(2);
  console.log(`${N} games, average length ${per(tot.years)} years`);
  console.log(`Collapse year: min ${collapse[0]}, 10th pct ${collapse[Math.floor(N * 0.1)]}, median ${collapse[N >> 1]}, 90th pct ${collapse[Math.floor(N * 0.9)]}, max ${collapse[N - 1]}`);
  console.log('\nPer seat (a fair share of wins is 25%):');
  for (const k of kinds) {
    console.log(`  ${k.padEnd(12)} win ${pct(wins[k], seats[k]).padStart(6)}  independent ${pct(indep[k], seats[k]).padStart(6)}  eliminated ${pct(dead[k], seats[k]).padStart(6)}  Mandate ${pct(mandate[k], seats[k]).padStart(6)}`);
  }
  console.log('\nPer game:');
  console.log('  relic fates:', Object.entries(tot.relics).map(([a, b]) => `${a} ${per(b)}`).join(', '), `, still held at end ${per(tot.idleRelics)}`);
  console.log('  pacts:', Object.entries(tot.pacts).map(([a, b]) => `${a} ${per(b)}`).join(', '));
  console.log('  defiance:', Object.entries(tot.defiance).map(([a, b]) => `${a} ${per(b)}`).join(', '));
  console.log(`  concealments caught ${per(tot.caught)}, battles between lords ${per(tot.wars)}`);
}
