// Makes the site's pictures ahead of customers, so nobody waits for a picture's first resize.
//   • every product picture (from /shop) at 384 (cards) and 750 (cards on sharp screens, and
//     the product page on phones)
//   • every homepage picture at the widths phones and computers ask for
// Ones already made cost nothing; each new one uses one of Vercel's monthly image
// transformations (Hobby: 5,000), and stays ready for 31 days. A renamed picture is new.
//   npm run warm-images                      → the live site
//   npm run warm-images -- https://other.app → another address
const base = (process.argv[2] ?? "https://stickstore.vercel.app").replace(/\/$/, "");
const CARD_WIDTHS = [384, 750];
const HOME_WIDTHS = [256, 384, 750, 1080, 1600];

const page = async (path) => (await fetch(`${base}${path}`)).text();
const [shop, home] = await Promise.all([page("/shop"), page("/")]);

const remote = shop.match(/https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/product-images\/[^"\\\s]+?\.(?:webp|jpe?g|png)/g) ?? [];
const local = (shop.match(/(?<![\w.])\/images\/[A-Za-z0-9/_.-]+?\.(?:webp|jpe?g|png)/g) ?? []);
const homeImages = [...home.matchAll(/\/_next\/image\?url=([^&"]+)&amp;w=\d+/g)].map((m) => decodeURIComponent(m[1]));

const jobs = new Set();
for (const u of new Set([...remote, ...local])) for (const w of CARD_WIDTHS) jobs.add(`${base}/_next/image?url=${encodeURIComponent(u)}&w=${w}&q=75`);
for (const u of new Set(homeImages)) for (const w of HOME_WIDTHS) jobs.add(`${base}/_next/image?url=${encodeURIComponent(u)}&w=${w}&q=75`);
console.log(`${new Set([...remote, ...local]).size} product pictures, ${new Set(homeImages).size} homepage pictures → ${jobs.size} sizes to check`);

const queue = [...jobs];
const tally = { HIT: 0, MISS: 0, other: 0, failed: 0 };
let next = 0;
async function worker() {
  while (next < queue.length) {
    const url = queue[next++];
    try {
      const res = await fetch(url, { headers: { Accept: "image/webp,image/*,*/*;q=0.8" } });
      await res.arrayBuffer();
      if (!res.ok) tally.failed++;
      else {
        const c = res.headers.get("x-vercel-cache") ?? "";
        if (c === "HIT" || c === "MISS") tally[c]++;
        else tally.other++;
      }
    } catch {
      tally.failed++;
    }
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
console.log(`already ready: ${tally.HIT}, made now: ${tally.MISS}, other: ${tally.other}, failed: ${tally.failed}`);
