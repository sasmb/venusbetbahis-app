// pipeline/lib/interlink-map.mjs
//
// Editorial maps for the `interlink` command: which tags each live post carries and
// which siblings it links to in its "Related Reading" block. Hand-curated (an editor's
// call, not something to infer), but kept as data so `run.mjs interlink` stays generic
// and idempotent. Add a post here, re-run interlink, and it's tagged + cross-linked.
//
// TAGS: values are tag NAMES (the command resolves/creates each name → id, reusing an
// existing tag when the slug already exists so we never duplicate "IDDAA" etc.). Style
// mirrors the older posts: a mix of entity/brand + topic tags. Turkish tags for Turkish
// posts, English for the English posts.
//
// RELATED: values are WordPress post IDs. The command turns each into a live-URL anchor
// with the target's real title, and refuses to link to a target that isn't published
// (so a held draft can never become a 404 link).

// Reused existing tag names (already in WP): "IDDAA", "Turkey betting", "betting guide",
// "betting tips", "prediction", "World Cup 2026", "Süper Lig". New ones are created once.
export const TAGS = {
  // --- 13 new Turkish posts ---
  114: ['IDDAA', 'iddaa nasıl oynanır', 'bahis rehberi', 'Turkey betting'],        // iddaa-nasil-oynanir
  120: ['IDDAA', 'bahis oranları', 'oran hesaplama', 'bahis rehberi'],              // iddaa-oranlari-nasil-hesaplanir
  121: ['IDDAA', 'lisanslı bahis', 'Spor Toto', 'güvenilir bahis'],                 // lisansli-iddaa-siteleri
  134: ['IDDAA', 'canlı bahis', 'canlı iddaa', 'bahis rehberi'],                    // canli-iddaa-nasil-oynanir
  175: ['IDDAA', 'bahis türleri', 'bahis pazarları', 'bahis rehberi'],              // iddaa-bahis-turleri
  176: ['IDDAA', 'alt üst bahis', 'bahis türleri', 'bahis rehberi'],                // alt-ust-bahis-nedir
  177: ['IDDAA', 'bahis kuponu', 'kupon yapma', 'bahis rehberi'],                   // iddaa-kupon-nasil-yapilir
  119: ['güvenilir bahis', 'lisanslı bahis', 'bahis güvenliği', 'sorumlu bahis'],   // guvenilir-bahis-sitesi
  122: ['yasadışı bahis', 'bahis güvenliği', 'sorumlu bahis', 'kaçak bahis'],       // yasadisi-bahis-siteleri
  131: ['kumar bağımlılığı', 'sorumlu bahis', 'Yeşilay', 'YEDAM'],                  // kumar-bagimliligi-belirtileri
  137: ['kumar bağımlılığı', 'Yeşilay', 'YEDAM', 'ALO 115', 'sorumlu bahis'],       // kumar-bagimliligi-yardim-hatti
  178: ['sahte bahis sitesi', 'bahis dolandırıcılığı', 'bahis güvenliği', 'sorumlu bahis'], // sahte-bahis-sitesi
  179: ['ödeme yapmayan site', 'bahis dolandırıcılığı', 'bahis güvenliği', 'sorumlu bahis'], // odeme-yapmayan-bahis-sitesi
  // --- refreshed match posts (were held drafts, now live) ---
  12: ['Fransa', 'İsveç', 'Dünya Kupası 2026', 'Mbappé', 'maç raporu'],  // fransa-isvec-mac-raporu
  15: ['Formula 1', 'British Grand Prix', 'Antonelli', 'F1 2026', 'prediction'], // british-grand-prix-2026-prediction
  // --- 8 old posts already carry tags; listed so interlink can top up sorumlu-bahis
  //     where relevant, but we leave their existing entity tags untouched. ---
};

// Related Reading clusters. Hub-aware: the İddaa Nasıl Oynanır pillar (114) anchors the
// "how betting works" cluster (cat 13); the safety posts cluster in cat 12; a couple of
// bridges tie the new Turkish cluster to the older IDDAA Explained (14) / World Cup (17).
export const RELATED = {
  // how-betting-works cluster (cat 13) — pillar 114 links out; spokes link back to pillar + a sibling
  114: [175, 120, 177],   // nasıl oynanır → türleri, oranları, kupon
  120: [114, 176, 175],   // oranları → nasıl oynanır, alt/üst, türleri
  121: [119, 122, 178],   // lisanslı siteler → güvenilir, yasadışı, sahte (safety bridge)
  134: [114, 175, 177],   // canlı iddaa → nasıl oynanır, türleri, kupon
  175: [114, 176, 120],   // bahis türleri → nasıl oynanır, alt/üst, oranları
  176: [175, 120, 114],   // alt/üst → türleri, oranları, nasıl oynanır
  177: [114, 175, 134],   // kupon → nasıl oynanır, türleri, canlı
  // consumer-safety cluster (cat 12)
  119: [121, 178, 122],   // güvenilir site → lisanslı, sahte, yasadışı
  122: [121, 178, 179],   // yasadışı → lisanslı, sahte, ödeme yapmayan
  178: [179, 119, 122],   // sahte site → ödeme yapmayan, güvenilir, yasadışı
  179: [178, 119, 137],   // ödeme yapmayan → sahte, güvenilir, yardım hattı
  131: [137, 119, 122],   // bağımlılık belirtileri → yardım hattı, güvenilir, yasadışı
  137: [131, 119, 179],   // yardım hattı → belirtileri, güvenilir, ödeme yapmayan
  // bridges from older English posts into the new Turkish IDDAA cluster
  14:  [114, 175, 121],   // IDDAA Explained → nasıl oynanır, türleri, lisanslı
  17:  [114, 121, 122],   // World Cup IDDAA guide → nasıl oynanır, lisanslı, yasadışı
  // older sport-specific posts → tie each into the IDDAA education hub + a topical sibling
  10:  [14, 17],          // Osimhen title odds → IDDAA Explained, World Cup guide
  11:  [14, 121],         // Sultanlar Ligi guide → IDDAA Explained, lisanslı siteler
  13:  [17, 12, 14],      // Türkiye 3-2 USA recap → World Cup guide, France recap, IDDAA Explained
  16:  [15, 14, 121],     // UFC 329 → British GP preview, IDDAA Explained, lisanslı siteler
  18:  [14, 121],         // BSL basketball guide → IDDAA Explained, lisanslı siteler
  19:  [14, 121],         // TJK horse racing guide → IDDAA Explained, lisanslı siteler
  // refreshed match posts (were held drafts, now live) — cross-linked both ways
  12:  [17, 13, 14],      // France 3-0 Sweden recap → World Cup guide, Türkiye-USA recap, IDDAA Explained
  15:  [14, 16],          // British GP preview → IDDAA Explained, UFC 329
};
