# Talcro — game design document

**Status:** first draft, written from design conversations. "Talcro" is a
working title. Numbers throughout are placeholders to be tuned in play.
Items still undecided are collected in [Open questions](#14-open-questions).

---

## 1. Summary

Talcro is a turn-based strategy game about the end of an empire. The players
are feudal lords of a remote sector. The empire itself is never on the map:
it is felt through its demands, its gifts and its fading ability to punish.

The game starts where most 4X games end, inside a working order, and is about
what each lord does as that order fails. Some try to save it and inherit it,
some to replace it, some to break it up. The emphasis is on logistics and
politics, with combat resolved quickly.

**Tone and references:** Asimov's *Foundation*, Herbert's *Dune*, the late
Roman Empire. Logistics ideas draw on *Anacreon: Reconstruction 4021*.

**Format:** single player against computer lords first, multiplayer as an
option. Traditional turns, one turn per year, about 100 turns per game.

## 2. Design pillars

1. **Borrowed strength.** What makes a lord powerful at the start belongs to
   the empire: its ships, its freight, its exchange, its parts. All of it
   runs out.
2. **Preparation leaves traces.** A lord cannot change sides in a turn.
   Changing course takes years of groundwork, and groundwork can be found.
3. **Nobody is self-sufficient.** A lord holds a handful of specialised
   worlds and depends on others from the first turn.
4. **The collapse is caused, not scheduled.** Imperial strength is a visible
   number that every lord pushes on. The players decide when the empire
   falls, but no one of them controls it.
5. **Limited snowballing.** Growth is braked by irreplaceable ships, by
   worlds that resist a lord they disagree with, and by distance.

## 3. The core loop

Each year a lord:

1. Reads the state of the empire and the demands it has made.
2. Decides what to pay, what to hide and what to withhold.
3. Commits influence to prop the empire up or to undermine it.
4. Adjusts worlds, routes and trade agreements to cover shortages.
5. Advances long projects: recovering or researching technology, shifting
   the leaning of their worlds, pursuing titles, building coalitions.
6. Moves fleets, and occasionally fights.

The recurring decision is **how far to step out of line this year**, given
what the empire can still see and still punish, and what the other lords are
likely to do.

## 4. The empire and its strength

### 4.1 Imperial strength

A single number from 100 down to 0, visible to all players.

- It decays every year from causes outside the sector, and the decay
  accelerates.
- Lords can slow or speed the decay but cannot reverse it. Collapse is
  inevitable; its timing is not.
- Different effects switch on at thresholds, so players can plan for a
  particular value and time multi-year projects to land after it.

| Strength | State | What changes |
|---|---|---|
| 100–80 | Ordered | Full audits. Any number of lords can be punished. |
| 80–60 | Strained | The ship census is unreliable: relic ships can be hidden. |
| 60–40 | Blind | Production audits fail: tribute can be under-reported. |
| 40–20 | Overstretched | Only one lord can be punished per year. Warrants are not enforced, so lords can fight each other. |
| 20–0 | Collapse | Imperial ships and freight stop. Independence can be declared. |

The game's three phases (dependence, collapse, reforging) follow from this
track and are not declared separately.

### 4.2 The council step

Once a year every lord secretly commits influence either to support the
empire or to undermine it. The net movement is public. Who pushed which way
is hidden unless espionage uncovers it, and discovered sabotage is
attributable.

This lets a lord spoil a rival's timing, for example by propping the empire
up for a year so that a project waiting on a threshold is delayed.

### 4.3 What the empire demands

- **Tribute, paid in goods.** Demands rise every year, and rise faster as
  strength falls. The empire asks for what a lord's worlds produce and
  sometimes for what they do not.
- **Recall of relic ships** for wars elsewhere.
- **Levies** of troops or ordinary ships *(to be detailed)*.

Demands grow as the power to enforce them shrinks. At some point defiance
becomes rational, but the empire can still make an example of one defaulter.
No lord wants to be first, so lords who intend to defy need to do it
together. This is the reason secret coalitions exist.

### 4.4 What the empire gives

- **Imperial freight:** fast delivery that covers gaps in a lord's economy.
- **The Imperial Exchange** (section 8.4).
- **Imperial parts**, needed to keep advanced technology running.
- **Protection and law:** a lord may not attack another without a warrant.
- **Favour:** exemptions from tribute, extra parts, titles, and the right to
  collect other lords' tribute.

### 4.5 Punishment

While strength is high, a punitive fleet of fast imperial ships can reach any
world within a turn or two. The number of lords it can deal with in a year
falls with strength (see the table).

## 5. Lords, dispositions and leanings

### 5.1 The disposition grid

Disposition is a position on two axes: old order against new, and
centralised against decentralised.

| | Old order | New order |
|---|---|---|
| **Centralised** | **Restorer.** Reforge the empire in your own name. | **Founder.** Build a new state on new terms. |
| **Decentralised** | **Holdout.** Keep your realm sovereign and answer to no one. | **League.** Shatter the empire, then bind the pieces by trade. |

### 5.2 Public stance and private disposition

- **Public stance** is a declaration. It can change in a turn and governs how
  the empire and other lords treat you.
- **Private disposition** is where the lord's court, officers and
  institutions really stand. It moves slowly and only through investment:
  appointments, propaganda, purges, choice of trading partners.
- **The gap between them** is the risk a lord carries. A wide gap is what
  imperial inspectors and rival spies can detect.

### 5.3 System leanings

Every world has its own leaning on the same two axes.

- A world drifts slowly toward its lord's private disposition.
- A lord's actions cause unrest on each world in proportion to how far the
  action is from that world's leaning. Declaring independence with loyal
  worlds, or joining a coalition the populace opposes, risks revolt.
- Taking a like-minded world is cheap. Taking an opposed one is expensive.
- A world under a failing or drifting lord may defect to a neighbouring lord
  it agrees with.

Expected effects: the map sorts into like-minded blocs over time; lords of
the same disposition are each other's most direct rivals; and a lord who
wants to change course must move their own worlds first.

The brake on like-minded lords absorbing each other is legal while the empire
stands (a warrant is needed) and a matter of claims afterwards (section 6).

## 6. Titles

Most worlds on the map are held by **stewards**: non-player holders who are
apathetic and slowly decaying. The hierarchy is shallow: steward, lord, and
the sector governorship.

A title is a legal right granted by the empire, of two kinds:

- **Charter:** a claim on a world. Taking a world you hold the charter for
  costs little legitimacy.
- **Office:** a sector-wide power. Examples: command of the imperial ships
  stationed in the sector, collection of tribute, keeping of the technical
  archives, management of the Exchange.

Offices are the working pieces of the empire. A Restorer who holds most of
them at the collapse is already most of a government.

A title only carries weight on worlds that still lean toward the old order.

## 7. The map and movement

- Star systems scattered on an open two-dimensional grid. No lanes. Geography
  comes from distance and from spheres of influence.
- About 40 worlds, 4 to 6 lords with four or five worlds each, the rest held
  by stewards.
- Ships built in the sector are slow. Freight is slowest of all.
- Imperial ships are fast, crossing the sector in a turn or two. No lord can
  build them.

As the empire fails, fast travel disappears and the sector effectively grows:
specialised worlds lose their supply and neighbours matter more than the
capital. In the reforging, whoever recovers the old drive or discovers a new
one shrinks the map again for themselves.

## 8. Economy and logistics

### 8.1 Goods

There is no money. Five goods:

| Good | Role |
|---|---|
| Food | Feeds populations. |
| Metals | Raw material. |
| Fuel | Moves fleets and freight. |
| Machinery | Made from metals. Needed to build and maintain everything. |
| Imperial parts | Cannot be made in the sector. Needed to keep relic ships and other imperial technology running. |

### 8.2 Worlds

- Each world has a **designation** that says what it is for. The world runs
  itself toward that designation over several years.
- Specialisation is more efficient and more exposed: a specialised world
  produces more and depends on imports for everything else.
- Changing a designation is costly and slow, so it is a commitment.
- Shortages are forecast and shown plainly, with their consequences. The
  player should never have to discover a shortage from a zero in a table.

### 8.3 Freight

- Freighters are physical and slow. They can be raided, blockaded or seized.
- The player sets **standing routes** once. Loads adjust to need without
  further orders.
- Imperial freight covers gaps early on and degrades with imperial strength.

### 8.4 The Imperial Exchange

- Swaps any good for any other. It holds a pool of each good, and the rate
  moves against whatever is scarce.
- It has a physical location. Goods must be hauled to and from it.
- Its rates worsen and its deliveries slow as strength falls. At collapse it
  stops.
- After the collapse it can be rebuilt and controlled by a lord. This is the
  League's central goal.

### 8.5 Trade between lords

- **Standing contracts:** X of one good for Y of another each year.
- The Exchange covers shortfalls at a worse rate.
- Breaking a contract is a visible political act.

## 9. Technology

Two separate trees.

### 9.1 Imperial technology

- The lords begin with it and are losing it. Imperial shipyards once built
  ships nobody can now reproduce.
- The Restorer's project is to **recover** the know-how: first how to make
  parts, eventually how to build the ships.
- Recovery depends on archives, intact relics and standing with the empire.

### 9.2 New technology

- Research into it is forbidden by a paranoid empire. Pursuing it is a crime
  that audits can detect while strength is high.
- It starts well behind imperial technology and overtakes it only late.
- Dismantling a relic ship advances it.

The ban forces the choice. A lord cannot quietly pursue both: starting new
research is a commitment to eventual independence.

### 9.3 Relic ships

Lords begin with a small number of advanced, ageing ships that cannot be
replaced.

- **Upkeep needs imperial parts.** Idle relics still wear out.
- **Cannibalising:** scrap one relic to keep others running.
- **Dismantling for study:** destroy a relic to advance new technology. Hard
  to hide.
- **Recall:** the empire may demand them back.
- Losses are permanent, so every early war spends something that cannot be
  rebuilt.

This gives two power curves. Loyal lords start strong and decline, holding
on through favour and parts. Separatist lords start weak and rise. The curves
cross around the collapse.

## 10. Combat

Quick resolution with no tactical layer. The outcome is decided mainly by
what each side brought and whether it could be supplied. Relic ships are the
main modifier. A world's leaning affects how hard it is to take and to hold.

## 11. Victory

Tiered, so that backing a winner and wanting to be the winner both count.

| Tier | Condition |
|---|---|
| **Sovereign** | You lead the order that reforges the sector. |
| **Pillar** | You are a high-standing member of the winning order. |
| **Survivor** | You still hold your realm, on the losing side. |

How each disposition reaches Sovereign:

- **Restorer:** holds the offices and charters, recovers imperial technology,
  and is recognised as the empire's successor.
- **Founder:** unifies the sector under a new state and new technology.
- **League:** controls the rebuilt Exchange, with most of the sector trading
  through it.
- **Holdout:** remains sovereign and self-sustaining while no one unifies the
  sector by the end of the game.

## 12. Computer lords

Computer lords use the same rules as the player: a public stance, a private
disposition, leanings, the council step. Their private disposition can be
uncovered by the same espionage. They can aim for Pillar, which gives them
reasons to join and to leave coalitions.

## 13. Deferred

- **Piracy.** Left out until the core works. The intended shape: pirates
  emerge from the collapse (deserting imperial crews, failed steward worlds),
  any lord can sponsor them as deniable raiders, and a lord who loses every
  world continues as a corsair fleet. Piracy is not a disposition.
- **Credit** as the League's late discovery, standing in for money.
- **Multiplayer.**

## 14. Open questions

1. Turn structure: the order of the steps within a year, and whether
   movement is simultaneous.
2. Designations: the list, and what each produces and needs.
3. Espionage: how lords uncover each other's disposition, council votes,
   hidden ships and forbidden research.
4. Coalitions: how they form, what binds them, how betrayal works.
5. Favour: how it is earned and spent, and how titles are petitioned for.
6. Stewards: how they decay, and what happens to a world whose steward fails.
7. Influence: what it is and where it comes from.
8. Unrest and revolt: thresholds and consequences.
9. How the game ends: a fixed year, or when an order is recognised.
10. Levies, and whether ordinary ship types are distinguished.
11. Which technology tree the League and the Holdout use.

## 15. Risks to the fun, and how to test them

The design is rich in systems, and the danger is that they are interesting
to describe and slow to play. The specific risks:

- **Phase one is waiting.** If the early game is paying tribute until a
  number drops, it will be dull. Each early year needs a real decision: what
  to hide, whom to court, what to start in secret.
- **Hoarding.** Relic ships that are never spent are not a decision. Upkeep,
  cannibalising and recall are meant to force the choice; this needs testing.
- **Logistics as chores.** Routes and shortages must be few enough to hold
  in the head. Four or five worlds per lord is chosen for this reason.
- **The coordination problem falls flat against computer lords.** The
  first-to-defy tension depends on believable, readable opponents.
- **Too many meters.** Strength, favour, influence, leaning, unrest,
  legitimacy. Some of these should probably merge.

**Proposed first test.** Before building the full game, build the smallest
version of the central decision: three or four lords, three worlds each, the
strength track with its thresholds, tribute, the council step, relic ships
and punishment. No research, no titles, no exchange. If deciding each year
whether to pay, hide or defy is interesting with only that, the rest has a
foundation. If it is not, more systems will not fix it.
