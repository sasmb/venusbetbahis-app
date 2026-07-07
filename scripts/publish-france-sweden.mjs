// Publish France vs Sweden preview as DRAFT to WordPress
const BASE = "https://venussports.live/wp-json/wp/v2";
const user = process.env.WP_USER;
const pass = (process.env.WP_APP_PASSWORD || "").replace(/\s+/g, "");
const auth = "Basic " + Buffer.from(user + ":" + pass).toString("base64");

const title = "France vs Sweden Preview: Odds, Tips & Prediction – June 30, 2026";

const meta =
  "France vs Sweden prediction, World Cup odds and tips for the Round of 32 on June 30. Form, key players, injury news and the IDDAA market to watch. Read more →";

const content = `<p><strong>By Emre Demir</strong>, Senior Sports Writer · Last updated: 29 June 2026</p>

<p>Our France vs Sweden prediction starts with the gap in the numbers. France won all three Group I games, scored 10 and conceded 2, beating Senegal 3-1, Iraq 3-0 and Norway 4-1. Sweden scraped into the Round of 32 as one of the eight best third-placed sides, finishing on four points after a 5-1 win over Tunisia, a 5-1 loss to the Netherlands and a 1-1 draw with Japan. The two meet at MetLife Stadium in East Rutherford, New Jersey, on Tuesday 30 June, kick-off 22:00 Turkish time.</p>

<p>That form line is why the market treats this as a mismatch. France are the top seed in everything that matters here: goals scored, expected-goals difference, and squad depth. Sweden's route in was the side door, and they know it.</p>

<div style="background:#f8f9fa;border-left:4px solid #0066cc;padding:12px 16px;margin:16px 0;border-radius:0 8px 8px 0;">
  <strong>Compare odds for this match:</strong> Find the best available odds at our recommended sportsbooks.
  <a href="[YOUR-AFFILIATE-LINK]" rel="sponsored" target="_blank">View current odds →</a>
  <br><small style="color:#666;">18+ only | Please gamble responsibly | IDDAA is Turkey's only licensed betting operator</small>
</div>

<h2>Head-to-head</h2>

<p>France hold a clear edge in the history. Across 23 meetings they have won 12, drawn 5 and lost 6, per Sports Mole's records. The most recent result went France's way, a 4-2 win in which Olivier Giroud scored twice. Sweden have beaten France six times down the years, but not when France have looked anything like this version.</p>

<h2>Key players</h2>

<p>Kylian Mbappé reached 100 caps in the group stage and now sits on four tournament goals, level with Ousmane Dembélé. Behind that pair, Michael Olise and Désiré Doué give Didier Deschamps four genuine attacking threats in one front line. Sweden answer with one of the tournament's best strike pairings on paper: Alexander Isak and Viktor Gyökeres, with Anthony Elanga's pace on the break. The danger for France is exactly that, a transition team that put five past Tunisia and can hurt anyone if the game opens up. Keeping Isak and Gyökeres starved of service is the first job for the French back line.</p>

<h2>Injury and suspension news</h2>

<p>France's main question is William Saliba, who was rested for the Norway game to manage a back problem. Reports this week suggest he is pushing to start in the knockout, with Dayot Upamecano alongside him. Sweden are without defender Isak Hien, ruled out for the rest of the tournament with a hamstring injury picked up against Japan, a real loss against a France front line this sharp. No suspensions are confirmed for either side going in, so both managers should have close to their first-choice XI.</p>

<h2>France vs Sweden World Cup odds and the betting angle</h2>

<p>This is a heavy-favourite market. Across the major books, France's win price implies roughly a 75-78% chance, with the draw near 16% and Sweden out around 8-10%; on the international books France sit close to -370 with Sweden around +1000. We can't confirm IDDAA's exact live line for this tie, so treat those as international references, not IDDAA prices. For Turkish bettors on IDDAA, the value isn't in a flat France win at a short price. The two markets to watch are the handicap, France -1.5 has been the talking point given they scored 10 in the group, and a France team total over, which sidesteps the question of whether Sweden grab a consolation. Match total under 3.5 has also been favoured, a nod to France's control rather than a goal flood.</p>

<blockquote>
<p><strong>Betting responsibly:</strong> This content is for informational purposes only. IDDAA (operated by Şans Girişim) is the only licensed sports betting operator in Turkey. Please gamble responsibly. If you feel gambling is affecting your life, seek help at <a href="https://yesilhat.gov.tr">yesilhat.gov.tr</a>.</p>
</blockquote>

<p>Sweden have the strikers to make this nervier than the prices suggest, but France's depth, their group-stage scoring and Sweden's leaky defensive record point one way. Prediction: France 3-1 Sweden, with France comfortable but conceding once on the counter.</p>`;

async function main() {
  // meta length check
  console.log("meta length:", meta.length);

  // resolve category
  const catRes = await fetch(`${BASE}/categories?slug=match-previews`, {
    headers: { Authorization: auth },
  });
  const cats = await catRes.json();
  if (!Array.isArray(cats) || !cats.length) {
    throw new Error("category not found: " + JSON.stringify(cats));
  }
  const catId = cats[0].id;
  console.log("category match-previews id:", catId);

  // optional tags
  const tagNames = ["France", "Sweden", "World Cup 2026", "prediction", "betting tips"];
  const tagIds = [];
  for (const name of tagNames) {
    try {
      const slug = name.toLowerCase().replace(/\s+/g, "-");
      let r = await fetch(`${BASE}/tags?slug=${slug}`, { headers: { Authorization: auth } });
      let arr = await r.json();
      if (Array.isArray(arr) && arr.length) {
        tagIds.push(arr[0].id);
        continue;
      }
      r = await fetch(`${BASE}/tags`, {
        method: "POST",
        headers: { Authorization: auth, "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const created = await r.json();
      if (created && created.id) tagIds.push(created.id);
    } catch (e) {
      // skip tag on error
    }
  }
  console.log("tag ids:", tagIds);

  const body = {
    title,
    content,
    excerpt: meta,
    status: "draft",
    categories: [catId],
  };
  if (tagIds.length) body.tags = tagIds;

  const res = await fetch(`${BASE}/posts`, {
    method: "POST",
    headers: { Authorization: auth, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const post = await res.json();
  if (!res.ok) throw new Error("post failed: " + JSON.stringify(post));
  console.log("DRAFT_ID:", post.id);
  console.log("DRAFT_LINK:", post.link);
  console.log("STATUS:", post.status);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
