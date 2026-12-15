"use client";

import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Trash2 } from "lucide-react";
import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { deleteImage, moveImage, updateImageAlt, uploadProductImage } from "@/app/admin/actions/products";
import type { AdminImage } from "@/lib/admin/queries";
import { ActionForm, FormMessage, SubmitButton, type FormState } from "./form";
import { Card, inputClass } from "./ui";

/** Upload (one request per file, so large batches never hit the body limit), reorder, caption and delete photos. */
export function ImagesManager({ productId, images }: { productId: string; images: AdminImage[] }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [progress, setProgress] = useState<string | null>(null);
  const [state, setState] = useState<FormState>({});

  const upload = (files: FileList | null) => {
    if (!files?.length) return;
    const list = Array.from(files);
    startTransition(async () => {
      const errors: string[] = [];
      for (const [i, file] of list.entries()) {
        setProgress(`Uploading ${i + 1} of ${list.length}…`);
        const fd = new FormData();
        fd.set("image", file);
        const res = await uploadProductImage(productId, {}, fd);
        if (res.error) errors.push(`${file.name}: ${res.error}`);
      }
      setProgress(null);
      if (fileRef.current) fileRef.current.value = "";
      setState(errors.length ? { error: errors.join(" ") } : { ok: true, message: `${list.length} image${list.length > 1 ? "s" : ""} uploaded.`, at: Date.now() });
    });
  };

  return (
    <Card title="Photos" description="The first photo is the main image. JPG, PNG, WebP or AVIF, up to 5 MB each.">
      {images.length > 0 && (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((img, i) => (
            <li key={img.id} className="rounded-xl border-2 border-line bg-paper/50 p-2">
              <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-paper-deep">
                <Image src={img.url} alt={img.alt ?? ""} fill unoptimized sizes="200px" className="object-cover" />
                {i === 0 && <span className="label absolute left-2 top-2 rounded-full bg-ink px-2 py-1 text-[0.55rem] text-card">Main</span>}
              </div>
              <ActionForm action={updateImageAlt.bind(null, img.id)} className="mt-2" showMessage={false}>
                <input name="alt" defaultValue={img.alt ?? ""} placeholder="Describe the photo" aria-label="Photo description" className={`${inputClass} py-1.5 text-xs`} />
              </ActionForm>
              <div className="mt-1.5 flex items-center justify-between">
                <span className="flex">
                  <ActionForm action={moveImage.bind(null, img.id, "up")} showMessage={false}>
                    <button type="submit" disabled={i === 0} className="rounded-full p-1.5 hover:bg-paper-deep disabled:opacity-30" aria-label="Move earlier">
                      <ArrowLeft className="size-4" />
                    </button>
                  </ActionForm>
                  <ActionForm action={moveImage.bind(null, img.id, "down")} showMessage={false}>
                    <button type="submit" disabled={i === images.length - 1} className="rounded-full p-1.5 hover:bg-paper-deep disabled:opacity-30" aria-label="Move later">
                      <ArrowRight className="size-4" />
                    </button>
                  </ActionForm>
                </span>
                <ActionForm action={deleteImage.bind(null, img.id)} confirm="Delete this photo?" showMessage={false}>
                  <SubmitButton variant="ghost" size="sm" className="text-peel">
                    <Trash2 className="size-4" aria-hidden /> Delete
                  </SubmitButton>
                </ActionForm>
              </div>
            </li>
          ))}
        </ul>
      )}

      <label
        className={`mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-ink/40 bg-paper/50 px-4 py-8 text-center transition-colors hover:border-ink hover:bg-paper ${pending ? "pointer-events-none opacity-70" : ""}`}
      >
        {pending ? <Loader2 className="size-6 animate-spin" aria-hidden /> : <ImagePlus className="size-6" aria-hidden />}
        <span className="font-display text-sm font-bold">{progress ?? "Add photos"}</span>
        <span className="text-xs text-ink-mute">Tap to choose one or more images</span>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          className="sr-only"
          onChange={(e) => upload(e.target.files)}
        />
      </label>
      <FormMessage state={state} />
    </Card>
  );
}
