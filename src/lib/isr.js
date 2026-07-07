/**
 * ISR (Incremental Static Regeneration) revalidation windows.
 *
 * Every page stays statically pre-rendered and CDN-fast — visitors never wait on
 * WordPress. `revalidate` only controls how stale a page may get before Next.js
 * rebuilds it in the BACKGROUND on the next request. So speed is fully preserved;
 * this just decides how quickly a WordPress edit shows up on the frontend.
 *
 * Tiered on purpose: sports/betting content (posts, home, category feeds) changes
 * often, so it refreshes hourly for freshness (recaps, previews, odds edits). Static
 * pages (About, trust pages) rarely change, so they refresh daily.
 */

// Content that changes often — refresh every hour.
export const REVALIDATE_CONTENT = 3600; // 1 hour

// Evergreen / low-churn pages — refresh once a day.
export const REVALIDATE_EVERGREEN = 86400; // 24 hours
