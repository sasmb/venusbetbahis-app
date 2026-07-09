# VenusBetBahis Pipeline — Runbook (site-specific)

This site now runs on the shared engine at `../../../shared-pipeline/`. **Read
`../../../shared-pipeline/RUNBOOK.md` first** for the full Stage 0→5 workflow — this file
only covers what's specific (and what's still unfinished) for venusbetbahis.

## Run commands from this folder

```
node --env-file=.env.local ../../../shared-pipeline/run.mjs --site venusbetbahis status
node --env-file=.env.local ../../../shared-pipeline/run.mjs --site venusbetbahis next
node --env-file=.env.local ../../../shared-pipeline/autopilot.mjs --site venusbetbahis plan
```

## ⚠ Before running this for real — see `pipeline/site.config.json._todo`

This site's pipeline folder was originally a byte-for-byte copy of venussports's. Three
things are still unresolved:

1. **`topic-map.json` is venussports's queue, not venusbetbahis's.** Do Semrush keyword
   research (database `tr`) for venusbetbahis's own seed terms before treating `status`/
   `next` output as real work to do.
2. **No `docs/author-ids.json` yet.** `foundation_first` in `autopilot.config.json` will
   correctly BLOCK autopilot publishing until authors exist and the trust pages
   (about-us, editorial-policy, how-we-review, responsible-gambling) are live — that's
   working as intended, not a bug.
3. **`guardrails.config.json.excluded_brands` contains `"venusbet"`**, which is a substring
   of this site's own name. Because the QA gate matches substrings, any draft mentioning
   "VenusBetBahis" will fold to a string containing "venusbet" and get hard-rejected as an
   excluded offshore brand. Confirm whether `"venusbet"` is a real distinct competitor to
   keep excluding, or drop it — before running `qa`/`publish` for real content.

Nothing above blocks the engine from running (`status`/`plan` work fine today) — they're
flagged so the first real content run doesn't silently misfire.
