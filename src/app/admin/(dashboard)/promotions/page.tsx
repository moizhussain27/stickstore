import type { Metadata } from "next";
import { PromotionForm } from "@/components/admin/promotion-form";
import { Card, PageHeader, Pill } from "@/components/admin/ui";
import { listProducts, listPromotions } from "@/lib/admin/queries";

export const metadata: Metadata = { title: "Offers" };

function liveState(p: { isActive: boolean; startsAt: string | null; endsAt: string | null }) {
  const now = Date.now();
  if (!p.isActive) return { label: "Paused", tone: "muted" as const };
  if (p.startsAt && Date.parse(p.startsAt) > now) return { label: "Scheduled", tone: "warn" as const };
  if (p.endsAt && Date.parse(p.endsAt) <= now) return { label: "Ended", tone: "muted" as const };
  return { label: "Live", tone: "peel" as const };
}

export default async function AdminPromotionsPage() {
  const [promotions, products] = await Promise.all([listPromotions(), listProducts()]);
  const options = products.map((p) => ({ id: p.id, name: p.name, categoryName: p.categoryName, promoGroup: p.promoGroup, isActive: p.isActive }));

  return (
    <>
      <PageHeader
        eyebrow="Marketing"
        title="Offers"
        description="Buy X Get Y Free tiers. The cart automatically gives customers the best combination of live offers on eligible products."
      />
      <div className="space-y-5">
        {promotions.map((p) => {
          const s = liveState(p);
          return (
            <Card
              key={p.id}
              title={p.name}
              description={`Buy ${p.buyQuantity}, get ${p.freeQuantity} free · ${p.productIds.length} eligible product${p.productIds.length === 1 ? "" : "s"}`}
              actions={<Pill tone={s.tone}>{s.label}</Pill>}
            >
              <PromotionForm key={JSON.stringify(p)} promotion={p} products={options} />
            </Card>
          );
        })}
        <Card title="New offer" className="border-dashed">
          <PromotionForm products={options} />
        </Card>
      </div>
    </>
  );
}
