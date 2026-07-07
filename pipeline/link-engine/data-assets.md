# Data-asset backlog (link-worthy, safety-first)

Each asset is a page/tool built to be *cited*, not to promote betting. Ranked by link potential.
"Standalone test": the asset must be useful to a reader/journalist who never touches an operator.

| Asset | Hub | What it is | Why it earns links | Refresh | Standalone? |
|---|---|---|---:|---|---|
| Licensed-operator index | C | Canonical list of Turkey-licensed operators (Spor Toto / IDDAA channel: Nesine, Misli, Bilyoner, Tuttur) vs. a running count of BTK-blocked domains | Journalists/consumer desks need one authoritative "who is actually legal" reference; updatable on every blocking wave = recurring news hook | Quarterly + on BTK wave | Yes |
| Unsafe-site red-flag checklist (data-backed) | C | The measurable signals of an unlicensed/scam site (no licence seal that verifies, payout-complaint patterns, copycat domains) | "How to spot a scam betting site" is the cite-able consumer-protection angle | Annual | Yes |
| Payout-complaint pattern report | C | Aggregated, anonymised analysis of common "frozen account / no payout" complaint types and what they signal | Original data = editorial links; consumer-protection framing | Annual | Yes |
| Süper Lig gol krallığı live table | A | Clean, embeddable top-scorer table | Small sports sites/forums embed & credit stat tables | Weekly (fixture) | Yes |
| Derby H2H record set | A | Historical head-to-head data for the big derbies | Evergreen + spikes on derby weeks; gets cited in previews | On derby | Yes |
| IDDAA odds-to-probability explainer widget | B | Interactive "convert odds → implied probability + margin" tool | Educational tools attract .edu-style/blog links; teaches EV honestly | Annual | Yes |

## Build order
1. **Licensed-operator index** — highest link value, and it doubles as the anchor for Hub C
   (`yasadışı bahis siteleri`). Generator scaffold: `build-licensed-index.mjs`.
2. Red-flag checklist (pairs with `güvenilir bahis sitesi nasıl anlaşılır`).
3. Sports stat tables (cheap, recurring, fixture-driven).

## Guardrail
No asset may name/link an excluded brand except to state, factually and without a link, that a
domain is **blocked/unlicensed**. The index lists blocked domains as a *count and status*, not as
clickable destinations.
