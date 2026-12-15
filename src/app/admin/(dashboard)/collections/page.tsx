import type { Metadata } from "next";
import Link from "next/link";
import { CollectionForm } from "@/components/admin/collection-form";
import { Card, Notice, PageHeader, Pill } from "@/components/admin/ui";
import { listCollections } from "@/lib/admin/queries";

export const metadata: Metadata = { title: "Themes" };

export default async function AdminCollectionsPage() {
  const collections = await listCollections();

  return (
    <>
      <PageHeader
        eyebrow="Catalogue"
        title="Themes"
        description="“Shop by theme” collections such as Cars, Anime → Dragon Ball, Sports. Tag products from each product’s page."
      />
      {collections === null ? (
        <Notice tone="warn">
          Themes need a one-time database update: run <code>supabase/migrations/20261218000000_collections.sql</code> in the
          Supabase SQL Editor, then reload this page.
        </Notice>
      ) : (
        <div className="space-y-5">
          {collections
            .filter((c) => !c.parentId)
            .map((top) => {
              const children = collections.filter((c) => c.parentId === top.id);
              const parents = collections.filter((c) => !c.parentId);
              return (
                <Card
                  key={top.id}
                  title={top.name}
                  actions={
                    <span className="flex items-center gap-2">
                      {!top.isActive && <Pill tone="muted">Hidden</Pill>}
                      <Link href={`/collections/${top.slug}`} target="_blank" className="text-sm font-semibold hover:underline">
                        {top.productCount} tagged · view
                      </Link>
                    </span>
                  }
                >
                  <CollectionForm key={JSON.stringify(top)} collection={top} parents={parents} />
                  {children.length > 0 && (
                    <div className="mt-5 space-y-4 border-t-2 border-line pt-5">
                      {children.map((c) => (
                        <div key={c.id} className="rounded-xl border-2 border-line bg-paper/50 p-4">
                          <p className="mb-3 flex items-center gap-2 font-display font-extrabold">
                            {c.name}
                            <span className="text-xs font-normal text-ink-mute">{c.productCount} tagged</span>
                            {!c.isActive && <Pill tone="muted">Hidden</Pill>}
                          </p>
                          <CollectionForm key={JSON.stringify(c)} collection={c} parents={parents} />
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              );
            })}
          <Card title="New collection" className="border-dashed">
            <CollectionForm parents={collections.filter((c) => !c.parentId)} />
          </Card>
        </div>
      )}
    </>
  );
}
