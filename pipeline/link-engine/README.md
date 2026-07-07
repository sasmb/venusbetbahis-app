# Link Engine — off-site authority for VenusSports

Topical authority (the content pipeline) is the **on-site** half of ranking. This folder is
the **off-site** half: earning links honestly. In a YMYL betting niche the quality bar is high
and the wrong tactics get manual-actioned fast, so this is deliberately narrow: **data-asset
digital PR + genuine consumer-protection angles**, nothing else.

## The rule (mirror of the content guardrails)

- **Earned/editorial links only.** No PBNs, no paid links, no link exchanges, no comment/forum
  drops, no gambling link-scheme networks. These are the exact "affiliate-funnel disguise"
  patterns Google and Turkish regulators both watch.
- **Never link out to, or pitch on behalf of, an unlicensed operator.** The excluded-brand list
  in `../guardrails.config.json` applies to outreach too.
- **The consumer-safety hub is the link magnet.** Journalists and brand-protection sites cite
  data about *how to avoid unsafe sites* — they do not cite promotional betting content.

## What earns links here (in priority order)

1. **Data assets (this folder).** Original, citable datasets/tools. Journalists link to numbers.
   - `licensed-operator-index` — the definitive list of Turkey-licensed operators vs. a running
     count of blocked domains. Newsworthy, updatable, uniquely ours. Generator: `build-licensed-index.mjs`.
   - "Unpaid payout / frozen account complaint" pattern analysis (consumer-protection framing).
   - Sports data: gol krallığı tables, predicted XIs, derby H2H records (Hub A) — scraped/cited
     by smaller sports sites and forums.
2. **Journalist requests.** Monitor HARO-style services + Turkish sports/consumer desks; respond
   as a *named, credentialed* author (this is why the E-E-A-T author work matters). See `outreach-targets.md`.
3. **Internal links.** Already handled by `scripts/add-related-links.mjs` — that's link-equity
   distribution across the hubs, not external, but it's part of the same system. Keep the
   hub→spoke corridors dense.

## Cadence

- Ship one data asset per quarter (aligned to the freshness cycle in the spec).
- Re-pitch the licensed-operator index whenever BTK publishes a new blocking wave (news hook).
- Track referring domains quarterly via Semrush `backlink_research` on the domain.

See `outreach-targets.md` for the target list + pitch templates, and `data-assets.md` for the
asset backlog with the link-worthiness rationale for each.
