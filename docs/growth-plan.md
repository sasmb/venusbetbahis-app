# VenusSports — Growth Plan (content authority + links)

The one-page answer to "will this work, and how do I run it continuously." Pairs with the
design in `../venussports-pipeline-spec.md` and the runbook in `../pipeline/RUNBOOK.md`.

## The thesis (why this works)

Rankings have two halves. **On-site topical authority** — covering a topic space so
completely and usefully that Google treats you as an authority on it — and **off-site
authority** — other sites linking to you. The pasted "topical exhaustion" strategy was strong
on the first half and silent on the second. This plan builds both, pointed only at content
that is legal, useful, and defensible.

We own three hubs, in this order of traffic value:

- **Hub A — Sports coverage** (Süper Lig fixtures, results, scorers, transfers). Highest volume,
  fixture-driven freshness, the traffic engine.
- **Hub B — Legal IDDAA betting education** (how it works, odds, EV, bankroll). Mid volume,
  easy wins, the "we know this topic" credibility layer.
- **Hub C — Consumer safety & responsible gambling** (spotting unlicensed/scam sites, licensing,
  help resources). Low volume but the **link magnet** and the E-E-A-T anchor.

## Will it work — honest version

- **Yes, as a compounding play, not an overnight one.** A young, low-authority domain indexes
  and ranks slowly. Early wins come from Tier-1 quick wins (`iddaa nasıl oynanır`, `gol krallığı`,
  `maç özeti`, `yasadışı bahis siteleri`), not the KD-85+ head terms.
- **Head terms are utility, not rank targets.** `süper lig puan durumu` (KD 89), `canlı skor`
  (KD 92) — Google owns those SERPs with its own widgets. Serve them as live pages for users;
  don't spend the budget trying to rank them.
- **Bulk is only safe because of the QA gate.** Bulk thin/templated content is the fastest way
  to demote a whole domain. The gate (code, not vibes) is what makes volume an asset. Keep it strict.
- **Topical authority plateaus without links.** That's why the link engine below is not optional.

## The two engines

### 1. Content engine (`../pipeline/`)
A hybrid pipeline: deterministic code owns the queue, the QA gate, publishing and logging;
Claude (via the runbook + Semrush MCP) owns SERP analysis and drafting. One page at a time,
tier order, drafts only.

```
node --env-file=.env.local pipeline/run.mjs status      # queue + progress
node --env-file=.env.local pipeline/run.mjs next        # next page scaffold
# ...draft per RUNBOOK Stage 1–3...
node --env-file=.env.local pipeline/run.mjs qa   drafts/SB-01.md   --page SB-01   # gate
node --env-file=.env.local pipeline/run.mjs publish drafts/SB-01.json --page SB-01  # → WP draft
```
The QA gate enforces: no operator-access intent, no offshore brand, licensed operators only,
18+/Yeşilay on Hub B/C, an information-gain block present, min length, no near-duplicates.
Verified by `pipeline/test/guardrails.test.mjs` (11/11 passing).

### 2. Link engine (`../pipeline/link-engine/`)
Off-site authority, earned only. Data-asset digital PR is the core: original, citable numbers
(the **licensed-operator index**, complaint-pattern analysis, sports stat tables) pitched on a
consumer-protection angle to journalists and stats sites. No PBNs, paid links, or link schemes.

## Continuous cadence

| Cadence | Action |
|---|---|
| Each session | Walk the queue: build the next Tier-1/2 page through Stages 1–5. |
| Each matchweek | Hub A previews before / recaps after (freshness + fast indexation). |
| Quarterly | Re-pull Semrush (`organic_research` keyword-gap) → queue new spokes; ship one data asset; re-pitch the licensed-operator index on the latest BTK blocking wave; broken-link sweep. |
| On rule change | Refresh evergreen Hub B/C pages when IDDAA/licensing changes. |

## Scheduling it
The per-session loop can be run by a scheduled Claude session (e.g. "build the next queued
VenusSports page each weekday morning, stop at the QA gate for my review"). Because the code
gate is deterministic, unattended runs still cannot publish anything non-compliant, and nothing
goes live without a human flipping the draft.

## Are we growing the right way? (honest read for a new domain)

**What we've actually posted so far: nothing is live.** There are 10 drafts + 5 trust pages,
all unpublished. So we haven't built any authority yet — it's all potential energy. Good news:
that means we can sequence the launch correctly instead of undoing mistakes.

**The one mistake in the existing drafts.** The 10 drafts are *one post per category* across ten
categories (Süper Lig, volleyball, F1, MMA, horse racing, basketball, IDDAA, guides, previews,
recaps). For a young domain that's breadth, not depth — ten shallow puddles that build authority
in nothing. Topical authority comes from going *deep* in a narrow area first. The autopilot fixes
this: it's `depth_first` across three active hubs and won't touch volleyball/F1/horse-racing/MMA
until B, A, and C are deep.

**The right launch order (encoded in `pipeline/autopilot.config.json`):**

1. **Foundation live first.** For a YMYL betting site Google checks *who you are* before trusting
   content. Publish the trust pages (About, Editorial Policy, How We Review, Responsible Gambling)
   and create the named authors **before** any article. The autopilot hard-blocks publishing until
   this is done — this is the single most important step for a new betting domain.
2. **Depth before breadth.** Finish Hub B (legal IDDAA education — low KD, winnable, builds
   credibility), then Hub A (Süper Lig — volume + freshness), then Hub C (safety — the
   differentiated, link-earning angle). One complete cluster out-ranks five half-clusters.
3. **Internal linking as you go.** Every spoke links to its hub pillar and back. That structure
   *is* the topical-authority signal — not the raw post count.
4. **Pace to the domain's age.** A brand-new site publishing many posts/day looks manipulative and
   indexes poorly. The ramp: ~1/day for the first ~6 weeks, 2/day to ~3 months, 3/day after. Volume
   earns the right to scale as trust accrues.
5. **Fixture freshness overrides the queue** when a marquee match is within 48h (fastest indexation
   signal for a new site).
6. **Earn a few real links** (link-engine) so the domain has enough trust to rank the cluster at all.

**So: is the engine growing authority the right way? Yes — with those two corrections applied**
(foundation-first, depth-first). The queue was already tier-ordered by winnability; the autopilot
adds the sequencing a new blog specifically needs.

## Autopilot (hands-off publishing)

`pipeline/autopilot.mjs` is the strategy brain. `plan` shows what it would do; `publish` gates then
posts. Publish mode is set in `autopilot.config.json` — currently `auto_hold_unverified`: it
publishes live automatically but holds any page still carrying an `UNVERIFIED` fact for a human
glance. It refuses to publish articles until the foundation is live and respects the pacing ramp.
Drafting is delegated (a scheduled Claude session now; an LLM adapter when you go fully headless).

## What we deliberately do NOT do
Target the five offshore brands; produce güncel-giriş / mirror / APK access pages; name, review,
or link unlicensed operators; buy or exchange links. These are the parts of the original document
that carried legal and ranking risk — the engine keeps the methodology and drops them.
