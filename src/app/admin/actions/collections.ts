"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { assertAdmin } from "@/lib/admin/auth";
import { bool, check, int, optStr, run, slugify, slugSchema, str, type ActionState } from "@/lib/admin/action";
import { CATALOG_TAG } from "@/lib/catalog/queries";
import { createClient } from "@/lib/supabase/server";

const collectionSchema = z.object({
  name: z.string().min(1, "Name is required.").max(120),
  slug: slugSchema,
  description: z.string().max(600).nullable(),
  parent_id: z.string().uuid().nullable(),
  sort_order: z.number().int(),
  is_active: z.boolean(),
});

export async function saveCollection(_prev: ActionState, fd: FormData): Promise<ActionState> {
  return run(async () => {
    await assertAdmin();
    const supabase = await createClient();
    const id = str(fd, "id");
    const name = str(fd, "name");
    const values = collectionSchema.parse({
      name,
      slug: str(fd, "slug") || slugify(name),
      description: optStr(fd, "description"),
      parent_id: optStr(fd, "parent_id"),
      sort_order: int(fd, "sort_order"),
      is_active: bool(fd, "is_active"),
    });
    if (id && values.parent_id === id) throw new Error("A collection can't be inside itself.");
    if (id) {
      z.string().uuid().parse(id);
      check(await supabase.from("collections").update(values).eq("id", id));
    } else {
      check(await supabase.from("collections").insert(values));
    }
    updateTag(CATALOG_TAG);
    return { message: id ? "Collection saved." : "Collection created." };
  });
}

export async function deleteCollection(collectionId: string): Promise<ActionState> {
  return run(async () => {
    z.string().uuid().parse(collectionId);
    await assertAdmin();
    const supabase = await createClient();
    check(await supabase.from("collections").delete().eq("id", collectionId));
    updateTag(CATALOG_TAG);
    return { message: "Collection deleted." };
  });
}
