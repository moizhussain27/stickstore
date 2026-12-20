"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect } from "react";
import { metaPixelId, trackPixel } from "@/lib/analytics/meta-pixel";

/** Loads the Meta Pixel (when NEXT_PUBLIC_META_PIXEL_ID is set) and sends a PageView on every page. */
export function MetaPixel() {
  if (!metaPixelId) return null;
  return (
    <>
      <Script id="meta-pixel" strategy="afterInteractive">
        {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init','${metaPixelId}');`}
      </Script>
      <PageViews />
    </>
  );
}

function PageViews() {
  const pathname = usePathname();
  useEffect(() => {
    // The init snippet runs after hydration; wait a tick so fbq exists on the first page.
    const t = window.setTimeout(() => trackPixel("PageView"), 0);
    return () => window.clearTimeout(t);
  }, [pathname]);
  return null;
}
