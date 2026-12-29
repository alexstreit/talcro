# Talcro — test slice

**Purpose.** The smallest playable game that answers one question: *is
deciding each year whether to pay, hide or defy interesting, against computer
lords?* It is a throwaway prototype for learning, not the start of the real
game. All numbers are starting guesses.

**Status:** built, in [../prototype](../prototype). This document describes
the rules as built. Section 12 lists what changed from the first draft of
these rules and why, and section 13 gives the first auto-play results.

See [design.md](design.md) for the full design this is cut from.

---

## 1. What is in and what is out

**In:** imperial strength and its thresholds, tribute, the council step,
relic ships and parts, one forbidden research track, audits, punishment,
pacts and denunciation, quick combat, three computer lords.

**Out:** the map, movement and freight, separate goods, designations, the
Exchange, titles and offices, system leanings and unrest, stewards,
espionage, piracy, the disposition grid.

The slice has no geography and no logistics. It tests the political core
only. Logistics needs its own slice later.

## 2. Setup

- Four lords: one human, three computer.
- Each lord starts with:

| | |
|---|---|
| Worlds | 3, each producing 10 goods a year |
| Goods in stock | 20 |
| Relic ships | 3 (strength 5 each) |
| Ordinary ships | 4 (strength 1 each) |
| Imperial parts | 3 |
| Standing with the empire | 5 (range 0 to 10) |
| Research level | 0 (range 0 to 4) |

- Imperial strength starts at 90.
- There are two resources: **goods**, which worlds produce, and **parts**,
  which only the empire gives.

## 3. Imperial strength

| Strength | State | Tribute demanded | Decay per year | Lords punished per year | Parts granted |
|---|---|---|---|---|---|
| 100–80 | Ordered | 20% of production | 2 | all | standing ÷ 2 |
| 79–60 | Strained | 30% | 3 | all | standing ÷ 2 |
| 59–40 | Blind | 40% | 4 | 2 | standing ÷ 2 |
| 39–20 | Overstretched | 55% | 5 | 1 | standing ÷ 4 |
| 19–1 | Failing | 55% | 6 | 1 | none |
| 0 | Collapsed | none | – | none | none |

Parts granted are rounded down. With no interference the empire collapses in
about 25 years.

**Recall.** In the year strength first falls below 70, and again below 50,
the empire recalls one third of each lord's *declared* relics, rounded up.

## 4. The year

All lords decide in secret and at the same time; then everything resolves.

### Step 1 — Edict
Strength decays. The year's tribute demand and any recall are announced.

### Step 2 — Decisions
Each lord chooses:

- **Tribute:** how much to pay, from nothing to the full demand.
- **Declared production:** honest, or under-reported by up to half. Tribute
  is demanded on the declared figure.
- **Relics:** how many to declare and how many to hide. Hidden relics are
  not counted for recall and cannot fight that year.
- **Recall:** yield the relics demanded, or refuse.
- **Council:** commit 0 to 3 pushes, each costing 3 goods, either to support
  the empire or to undermine it. Each push moves strength by 1. Together the
  lords can undo at most half the year's decay, or at most double it.
- **Build:** ordinary ships at 10 goods each.
- **Research:** pay 15 goods for the first level, and 10 more for each level
  after (15, 25, 35, 45). At most one paid level a year.
- **Relic work:** cannibalise a relic for 3 parts, or dismantle one for a
  research level.
- **Dealings:** propose a pact to another lord, or denounce one (section 6).
- **Attack:** when war is allowed, attack one other lord (section 7).

### Step 3 — Resolution
1. Tribute is collected. Each lord who paid less than half the demand
   weakens the empire by 1.
2. The net council movement is announced. Who pushed which way is not.
3. Audits (section 5).
4. Punishments (section 5).

### Step 4 — War
From the Overstretched state onward, a lord may attack one world of another
lord (section 7).

### Step 5 — Upkeep
- Each ordinary ship costs 2 goods. Ships that cannot be paid for are
  scrapped.
- Each relic needs 1 part. A relic without one has a 50% chance of breaking
  down for good.
- Standing changes: +1 for paying in full (but tribute alone raises standing
  no higher than 7), −1 for paying less, −2 for paying under half, +2 for
  yielding to a recall.

## 5. Audits and punishment

**Audit.** Each year the empire has a chance of catching each kind of
concealment a lord is engaged in that year:

| | Ordered | Strained | Blind | Overstretched | Failing |
|---|---|---|---|---|---|
| Hidden relics | 60% | 15% | 10% | 0% | 0% |
| Under-reported production | 60% | 50% | 10% | 0% | 0% |
| Research (in a year a level is gained) | 50% | 40% | 25% | 10% | 0% |

**Caught concealing:** the hidden thing is confiscated (the relics, twice the
unpaid tribute, or one research level), standing falls by 3 for each thing
found, and the offence is announced to all lords.

**Defiance** is paying under half the demand, or refusing a recall. The
empire sends a punitive fleet of strength equal to half of imperial strength.

- The empire can punish only as many lords a year as the table in section 3
  allows. If more defy, it chooses the lords with the weakest fleets.
- If the fleet wins, the lord loses one world for good and half their ships.
  A lord down to their last world keeps it and loses their stores instead.
- If the lord wins, imperial strength falls by 3 and the lord is independent:
  no more tribute, no more parts, no imperial protection.
- A defier the empire could not reach that year is not punished, but remains
  liable in later years.

## 6. Pacts and denunciation

- **Pact.** A lord may privately propose to another that they both defy this
  year. The other accepts or refuses. Nothing enforces a pact.
- **Denunciation.** A lord may denounce another. The denounced lord is
  audited that year at double the usual chance. If something is found the
  denouncer gains 2 standing; if not, the denouncer loses 1.

A lord who accepted a pact can keep it, quietly break it by paying as usual,
or denounce their partner.

## 7. Combat

Used for punitive fleets and for war between lords.

- Fleet strength = relics × 5 + ordinary ships × (1 + 0.25 × research level).
- A defender adds 6 for their worlds' own defences. While the empire stands,
  a defender with standing 6 or more also adds a quarter of imperial
  strength: the empire helps those in its favour.
- Each side's strength is multiplied by a random factor from 0.8 to 1.2. The
  higher total wins.
- The loser loses half the ships committed, the winner a quarter, spread
  across relics and ordinary ships in proportion.
- In a war between lords, a winning attacker takes a world. A captured world
  yields half its output. A lord's last world cannot be taken, so no lord is
  eliminated.

## 8. Collapse and the end

When strength reaches 0:

- **The Mandate.** The lord with the highest standing, if it is 8 or more
  and they are not independent, inherits the sector fleet: 2 relics and 4
  parts.
- Tribute, parts, audits and punishment end. War is unrestricted.
- The game runs **8 more years**, then ends.

**Winner:** the lord holding the most worlds. Ties are broken by fleet
strength.

This gives the two intended curves a payoff. A loyal lord arrives at the
collapse with working relics and perhaps the Mandate, then watches them wear
out. A separatist arrives with a larger and better ordinary fleet and fewer
relics.

## 9. Computer lords

Computer lords play by exactly the same rules and see only what the player
sees. They get no extra resources and no hidden information.

**Public information:** imperial strength, every lord's standing, declared
relics and ordinary ships, worlds held, the net council movement, and every
announced offence, punishment and battle.

**Private information:** goods and parts in stock, hidden relics, true
production, research level, council pushes, pacts.

Each computer lord is dealt one of three temperaments at random. The player
is not told which lord has which.

| Temperament | Aims for | Behaviour |
|---|---|---|
| **Courtier** | The Mandate | Pays in full and supports the empire in council. Hides nothing while audits are likely. Denounces a lord it has reason to suspect. Refuses pacts, and may denounce the proposer. Starts research only once the empire is Failing. |
| **Weathervane** | The best odds | Each year weighs the gain from each concealment against the audit chance and the cost in standing, and takes the ones that pay. Accepts a pact if the combined defiers exceed what the empire can punish, and breaks it if its partner looks weaker than it expected. |
| **Schemer** | An early break | Undermines the empire in council. Starts research as soon as the audit chance is 25% or less. Hides relics from recall. Proposes pacts. Defies once its fleet clearly outmatches the punitive fleet, or once enough lords will defy with it. |

Each temperament is a set of three numbers (how much risk it accepts, how
much it values standing, how reliably it keeps its word) fed to one shared
decision routine, so new temperaments are cheap to add.

**Readability.** A computer lord must be possible to read. The player should
be able to form a belief about each lord from public events: who gained
standing, whose fleet grew, which way the council moved, who was caught. The
year ends with a short chronicle listing those events.

## 10. What the prototype needs

- One screen: the strength track with its thresholds, the four lords' public
  figures, the player's private figures, this year's decisions, and the
  chronicle.
- **An auto-play mode** where all four lords are computer-run, able to play
  many games quickly and report results. This is how balance is checked.
- A record of each game: the player's choices by year, the collapse year and
  the final standings.

## 11. What we are looking for

The slice passes if most of these hold after a few dozen played games and a
few thousand auto-played ones.

| Question | Sign that it works |
|---|---|
| Is the yearly choice hard? | In most years the player can name a real alternative to what they did. |
| Is the early game alive? | There is a meaningful decision in the first five years, not only paying in full. |
| Do different approaches win? | In auto-play each temperament wins between 20% and 45% of games. |
| Does timing matter? | The collapse year varies by at least 8 years between games, and players act differently near thresholds. |
| Are relics spent, not hoarded? | Relics are used, cannibalised, dismantled or hidden in most games; few sit idle to the end. |
| Can the computer lords be read? | By mid-game the player can usually guess each lord's temperament, and is sometimes wrong. |
| Do pacts create tension? | Pacts are both kept and broken across games, and a betrayal is memorable. |
| Is it quick? | A full game takes under 30 minutes. |

**If it fails**, the likeliest causes and the first things to change:

- *Paying in full is always right early on:* shorten the Ordered state, or
  raise the cost of loyalty.
- *One temperament dominates:* adjust the Mandate, parts or research payoff.
- *Defying is a pure calculation:* widen the combat random factor, or hide
  part of the punitive fleet's strength.
- *The computer lords are opaque:* add more public signals to the chronicle.

## 12. What changed while building

The first draft of these rules did not survive auto-play. The changes:

| Change | Why |
|---|---|
| Punitive fleet is half of imperial strength, not a quarter. | Every lord could beat it by year 7. |
| Ordinary ships cost 2 a year in upkeep, not 1. | Fleets grew until relics and the punitive fleet stopped mattering. |
| Parts granted are standing ÷ 2, not ÷ 3. | Everyone's relics broke down by year 3 whatever they did. |
| Tribute alone raises standing only to 7; the Mandate needs 8. | Every lord reached full standing in five years just by paying. The Mandate now requires yielding relics or informing. |
| The empire helps defend lords of standing 6 or more. | Loyal lords were simply prey once war was unpoliced. |
| The Mandate is 2 relics and 4 parts, down from 3 and 6. | Loyal lords won half of all games. |
| Research costs more per level. | Every lord reached full research within four years of starting, which erased the head start. |
| A beaten punitive fleet costs the empire 3 strength, not 5; the council's total effect is capped. | The empire collapsed as early as year 8, or was propped up to year 70. |
| Captured worlds yield half, and a lord's last world cannot be taken. | One lord regularly ended holding all twelve worlds. |
| Pacts are for the current year only. | Simpler to play and to build. |

## 13. First results

From 3,000 auto-played games with four computer lords of random temperament.
A fair share of wins is 25% per seat.

| | Courtier | Weathervane | Schemer |
|---|---|---|---|
| Wins | 29% | 23% | 23% |
| Becomes independent | 0% | nearly always | nearly always |
| Holds the Mandate | 59% | – | – |

- **Collapse year** ranges from 12 to 30, with a median of 21. A full game
  is about 28 years.
- **Relics are spent.** Of the 12 the lords start with, about 3 are yielded
  to recalls, 3 break down, 3 are lost in battle, 1 is confiscated, and 1.5
  are cannibalised or dismantled. About 1.5 survive.
- **Pacts are rare:** under one a game between computer lords, and broken
  more often than kept.
- **Defiance almost always succeeds** when a computer lord tries it (2.7 wins
  a game against 0.1 losses), because computer lords wait until the odds are
  safe.
- **About four battles** between lords per game. Roughly 40% of games are
  decided by the fleet-strength tie-break.

What these numbers cannot show is whether the game is interesting to play.
Things to watch for when playing:

- The first five years may still offer little to decide.
- Computer lords of the same temperament behave almost identically in the
  same position.
- The years after the collapse are often static, since defence is favoured.
- Defiance may be a calculation with a known answer and not a gamble.
