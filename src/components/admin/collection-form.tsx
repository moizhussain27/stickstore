"use client";

import { deleteCollection, saveCollection } from "@/app/admin/actions/collections";
import type { AdminCollection } from "@/lib/admin/queries";
import { ActionForm, SubmitButton } from "./form";
import { Checkbox, Field, Input, Select } from "./ui";

export function CollectionForm({ collection, parents }: { collection?: AdminCollection; parents: AdminCollection[] }) {
  const k = collection?.id ?? "new";
  return (
    <>
      <ActionForm action={saveCollection} resetOnSuccess={!collection}>
        {collection && <input type="hidden" name="id" value={collection.id} />}
        <div className="grid gap-4 md:grid-cols-4">
          <Field label="Name" htmlFor={`cn-${k}`}>
            <Input id={`cn-${k}`} name="name" required maxLength={120} defaultValue={collection?.name} placeholder="e.g. Naruto" />
          </Field>
          <Field label="URL name (slug)" htmlFor={`cs-${k}`} hint="Blank = from name.">
            <Input id={`cs-${k}`} name="slug" maxLength={80} defaultValue={collection?.slug} />
          </Field>
          <Field label="Inside" htmlFor={`cp-${k}`} hint="Leave as top level for Cars / Anime / Sports.">
            <Select id={`cp-${k}`} name="parent_id" defaultValue={collection?.parentId ?? ""}>
              <option value="">— Top level —</option>
              {parents
                .filter((p) => p.id !== collection?.id)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
            </Select>
          </Field>
          <Field label="Sort order" htmlFor={`co-${k}`}>
            <Input id={`co-${k}`} name="sort_order" type="number" defaultValue={collection?.sortOrder ?? 0} />
          </Field>
          <Field label="Description (optional)" htmlFor={`cd-${k}`} className="md:col-span-3">
            <Input id={`cd-${k}`} name="description" maxLength={600} defaultValue={collection?.description ?? ""} />
          </Field>
          <Field label="Picture link (optional)" htmlFor={`ci-${k}`} className="md:col-span-2" hint="Shown on the homepage “Shop by” tile.">
            <Input id={`ci-${k}`} name="image_url" maxLength={1000} defaultValue={collection?.imageUrl ?? ""} placeholder="/images/… or your uploaded photo" />
          </Field>
          <Field label="Or upload a picture" htmlFor={`cf-${k}`} className="md:col-span-2">
            <Input id={`cf-${k}`} name="image" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="py-2 file:mr-3 file:rounded-full file:border-0 file:bg-ink file:px-3 file:py-1 file:text-xs file:font-bold file:text-card" />
          </Field>
          <div className="flex items-end pb-2">
            <Checkbox name="is_active" label="Visible in store" defaultChecked={collection?.isActive ?? true} />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <SubmitButton variant={collection ? "ink" : "peel"} size="sm" pendingLabel="Saving…">
            {collection ? "Save" : "Create collection"}
          </SubmitButton>
        </div>
      </ActionForm>
      {collection && (
        <ActionForm action={deleteCollection.bind(null, collection.id)} confirm={`Delete “${collection.name}”? Sub-collections inside it are deleted too; products are not.`} className="mt-2">
          <SubmitButton variant="ghost" size="sm" className="px-0 text-peel hover:bg-transparent hover:underline">
            Delete
          </SubmitButton>
        </ActionForm>
      )}
    </>
  );
}
