"use client";

import Image from "next/image";
import { deleteCategory, saveCategory } from "@/app/admin/actions/categories";
import type { AdminCategory } from "@/lib/admin/queries";
import { ActionForm, SubmitButton } from "./form";
import { Checkbox, Field, Input, Textarea } from "./ui";

/** One form for creating (no category) or editing (with category). */
export function CategoryForm({ category, imageChoices }: { category?: AdminCategory; imageChoices: string[] }) {
  const key = category?.id ?? "new";
  return (
    <div className="grid gap-5 md:grid-cols-[7rem_minmax(0,1fr)]">
      <div className="relative hidden aspect-[3/4] overflow-hidden rounded-xl border-2 border-line bg-paper-deep md:block">
        {category?.imageUrl && <Image src={category.imageUrl} alt="" fill unoptimized sizes="112px" className="object-cover" />}
      </div>
      <div>
        <ActionForm action={saveCategory} resetOnSuccess={!category}>
          {category && <input type="hidden" name="id" value={category.id} />}
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Name" htmlFor={`name-${key}`}>
              <Input id={`name-${key}`} name="name" required maxLength={120} defaultValue={category?.name} />
            </Field>
            <Field label="URL name (slug)" htmlFor={`slug-${key}`} hint="Leave blank to generate from the name.">
              <Input id={`slug-${key}`} name="slug" maxLength={80} defaultValue={category?.slug} />
            </Field>
            <Field label="Description" htmlFor={`desc-${key}`} className="md:col-span-2">
              <Textarea id={`desc-${key}`} name="description" rows={2} maxLength={600} defaultValue={category?.description ?? ""} />
            </Field>
            <Field label="Image URL" htmlFor={`img-${key}`} hint="Pick a product photo, paste a link, or upload a new image.">
              <Input id={`img-${key}`} name="image_url" list={`imgs-${key}`} defaultValue={category?.imageUrl ?? ""} />
              <datalist id={`imgs-${key}`}>
                {imageChoices.map((u) => (
                  <option key={u} value={u} />
                ))}
              </datalist>
            </Field>
            <Field label="Upload image" htmlFor={`file-${key}`}>
              <Input id={`file-${key}`} name="image" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="py-2 file:mr-3 file:rounded-full file:border-0 file:bg-ink file:px-3 file:py-1 file:text-xs file:font-bold file:text-card" />
            </Field>
            <Field label="Sort order" htmlFor={`sort-${key}`} hint="Lower numbers show first.">
              <Input id={`sort-${key}`} name="sort_order" type="number" defaultValue={category?.sortOrder ?? 0} />
            </Field>
            <div className="flex items-end pb-2">
              <Checkbox name="is_active" label="Visible in store" defaultChecked={category?.isActive ?? true} />
            </div>
          </div>
          <div className="mt-4">
            <SubmitButton variant={category ? "ink" : "peel"} pendingLabel="Saving…">
              {category ? "Save category" : "Create category"}
            </SubmitButton>
          </div>
        </ActionForm>

        {category && (
          <ActionForm
            action={deleteCategory.bind(null, category.id)}
            confirm={`Delete the “${category.name}” category?`}
            className="mt-3"
          >
            <SubmitButton variant="ghost" size="sm" className="px-0 text-peel hover:bg-transparent hover:underline">
              Delete category
            </SubmitButton>
          </ActionForm>
        )}
      </div>
    </div>
  );
}
