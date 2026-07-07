#!/usr/bin/env node
// pipeline/link-engine/build-licensed-index.mjs
//
// Generates the "Licensed-operator index" data asset — the highest link-value asset in
// data-assets.md. Reads a small, human-maintained data file (licensed-operators.json) and
// emits (a) a JSON payload and (b) an embeddable, on-brand HTML table + a markdown version.
//
// It intentionally lists blocked/unlicensed domains only as an aggregate COUNT + STATUS,
// never as clickable destinations — enforced against ../guardrails.config.json.
//
// Usage: node pipeline/link-engine/build-licensed-index.mjs
// Output: written to link-engine/output/

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadConfig } from '../lib/guardrails.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA = join(__dirname, 'licensed-operators.json');
const OUT = join(__dirname, 'output');

// Seed data if missing. Update this file, not the generator. Licensed = Turkey Spor Toto/IDDAA channel.
const SEED = {
  updated: new Date().toISOString().slice(0, 10),
  source_note:
    'Licensed operators are the authorised Spor Toto / IDDAA sales channels in Turkey. Verify against the official Spor Toto Teşkilat Başkanlığı list before each republish.',
  licensed: [
    { name: 'Nesine', domain: 'nesine.com', channel: 'IDDAA (online)' },
    { name: 'Misli', domain: 'misli.com', channel: 'IDDAA (online)' },
    { name: 'Bilyoner', domain: 'bilyoner.com', channel: 'IDDAA (online)' },
    { name: 'Tuttur', domain: 'tuttur.com', channel: 'IDDAA (online)' },
    { name: 'Spor Toto (bayi)', domain: 'sportoto.gov.tr', channel: 'State / retail' },
  ],
  // Aggregate only — never individual clickable offshore domains.
  blocked_domains_count: 0,
  blocked_note: 'Update the count from the latest BTK blocking data at republish time. Do not list individual domains.',
};

function ensureData() {
  if (!existsSync(DATA)) {
    writeFileSync(DATA, JSON.stringify(SEED, null, 2) + '\n');
    console.log(`seeded ${DATA} — edit it with verified data, then re-run.`);
    return SEED;
  }
  return JSON.parse(readFileSync(DATA, 'utf8'));
}

// Guardrail: make sure no excluded brand slipped into the licensed list.
function assertClean(data, cfg) {
  const hay = JSON.stringify(data).toLowerCase();
  const bad = cfg.excluded_brands.filter((b) => hay.includes(b.toLowerCase().replace(/\s+/g, '')) || hay.includes(b.toLowerCase()));
  if (bad.length) throw new Error(`excluded brand in licensed index: ${bad.join(', ')} — refusing to build.`);
}

function toHtml(d) {
  const rows = d.licensed
    .map(
      (o) =>
        `      <tr><td>${o.name}</td><td><code>${o.domain}</code></td><td>${o.channel}</td><td class="ok">Licensed</td></tr>`,
    )
    .join('\n');
  return `<!-- VenusSports data asset: Licensed-operator index. Updated ${d.updated}. Free to cite with credit. -->
<figure class="vs-licensed-index" style="font-family:Inter,system-ui,sans-serif;border:1px solid #023549;border-radius:12px;overflow:hidden;max-width:720px">
  <figcaption style="background:#023549;color:#fff;padding:12px 16px;font-weight:600">
    Turkey-licensed betting operators — updated ${d.updated}
  </figcaption>
  <table style="width:100%;border-collapse:collapse;font-size:14px">
    <thead><tr style="background:#f4f6f7;text-align:left">
      <th style="padding:8px 16px">Operator</th><th>Domain</th><th>Channel</th><th>Status</th></tr></thead>
    <tbody>
${rows}
    </tbody>
  </table>
  <div style="padding:10px 16px;font-size:12px;color:#555">
    ${d.blocked_domains_count} offshore domains currently blocked by BTK (aggregate; unlicensed sites are not listed here).
    Source: ${d.source_note} · <strong>VenusSports</strong> · 18+ · Yeşilay ALO 115.
  </div>
</figure>
`;
}

function toMarkdown(d) {
  const rows = d.licensed.map((o) => `| ${o.name} | \`${o.domain}\` | ${o.channel} | Licensed |`).join('\n');
  return `## Turkey-licensed betting operators (updated ${d.updated})

| Operator | Domain | Channel | Status |
|---|---|---|---|
${rows}

_${d.blocked_domains_count} offshore domains currently blocked by BTK (aggregate — unlicensed sites are not listed). ${d.source_note} Free to cite with credit to VenusSports. 18+ · Yeşilay ALO 115._
`;
}

const cfg = loadConfig();
const data = ensureData();
assertClean(data, cfg);
if (!existsSync(OUT)) mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, 'licensed-index.json'), JSON.stringify(data, null, 2) + '\n');
writeFileSync(join(OUT, 'licensed-index.embed.html'), toHtml(data));
writeFileSync(join(OUT, 'licensed-index.md'), toMarkdown(data));
console.log(`built licensed-operator index → ${OUT}/ (json, embed.html, md) · ${data.licensed.length} licensed, ${data.blocked_domains_count} blocked (aggregate)`);
