// Makes the product pictures ahead of customers, so nobody waits for a picture's first resize.
// Each picture at the two sizes phones use most (384: product cards; 750: cards on sharp
// screens and the product page). Ones already made cost nothing; each new one uses one of
// Vercel's monthly image transformations (Hobby: 5,000), and stays ready for 31 days.
//   npm run warm-images                      → the live site
//   npm run warm-images -- https://other.app → another address
const base = (process.argv[2] ?? "https://stickstore.vercel.app").replace(/\/$/, "");
const WIDTHS = [384, 750];

const html = await (await fetch(`${base}/shop`)).text();
const urls = [
  ...new Set(
    html.match(/https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/product-images\/[^"\\\s]+?\.(?:webp|jpe?g|png)/g) ?? [],
  ),
];
console.log(`${urls.length} product pictures × ${WIDTHS.length} sizes`);

const jobs = urls.flatMap((u) => WIDTHS.map((w) => `${base}/_next/image?url=${encodeURIComponent(u)}&w=${w}&q=75`));
const tally = { HIT: 0, MISS: 0, other: 0, failed: 0 };
let next = 0;
async function worker() {
  while (next < jobs.length) {
    const url = jobs[next++];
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
