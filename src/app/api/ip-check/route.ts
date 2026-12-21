// Temporary: shows which address headers the host passes, to set up the order limit on a new host.
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  const names = ["x-real-ip", "x-forwarded-for", "x-client-ip", "cf-connecting-ip", "true-client-ip", "x-forwarded", "forwarded", "x-cluster-client-ip"];
  const found: Record<string, string> = {};
  for (const n of names) {
    const v = request.headers.get(n);
    if (v) found[n] = v;
  }
  return Response.json(found, { headers: { "cache-control": "no-store" } });
}
