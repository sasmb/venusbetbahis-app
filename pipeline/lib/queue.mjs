// pipeline/lib/queue.mjs
//
// Build-queue state. The topic map (topic-map.json) is the source of pages; per-run
// progress is tracked in pipeline/state.json so runs are resumable and idempotent.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MAP_PATH = join(__dirname, '..', 'topic-map.json');
const STATE_PATH = join(__dirname, '..', 'state.json');

export function loadMap() {
  return JSON.parse(readFileSync(MAP_PATH, 'utf8'));
}

export function loadState() {
  if (!existsSync(STATE_PATH)) return { pages: {} };
  return JSON.parse(readFileSync(STATE_PATH, 'utf8'));
}

export function saveState(state) {
  writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + '\n');
}

// Merge queue (ordered by tier already) with per-page state.
export function pagesWithStatus() {
  const map = loadMap();
  const state = loadState();
  return map.queue.map((p) => ({
    ...p,
    hubMeta: map.hubs[p.hub],
    state: state.pages[p.id] || { stage: 0, status: p.status || 'todo' },
  }));
}

// Next page that isn't done yet, in tier order.
export function nextPage() {
  return pagesWithStatus().find((p) => p.state.status !== 'published' && p.state.status !== 'done') || null;
}

export function getPage(id) {
  return pagesWithStatus().find((p) => p.id === id) || null;
}

export function updatePageState(id, patch) {
  const state = loadState();
  state.pages[id] = { ...(state.pages[id] || {}), ...patch, updated: new Date().toISOString() };
  saveState(state);
  return state.pages[id];
}
