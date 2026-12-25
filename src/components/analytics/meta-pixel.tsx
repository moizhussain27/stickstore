"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { siteConfig } from "@/config/site";
import { pixelProducts, startPixel, trackPixel } from "@/lib/meta-pixel";

/** Loads the Pixel and counts each page opened. Order pages are left out: their address is private. */
export function MetaPixel({ id }: { id: string }) {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname.startsWith("/order/")) return;
    startPixel(id);
    trackPixel("PageView");
  }, [id, pathname]);
  return null;
}

/** Counts a product page being looked at. */
export function PixelProductView({ productId, name, price }: { productId: string; name: string; price: number | null }) {
  useEffect(() => {
    trackPixel("ViewContent", {
      ...pixelProducts([{ id: productId, quantity: 1 }], price, siteConfig.currency),
      content_name: name,
    });
  }, [productId, name, price]);
  return null;
}
