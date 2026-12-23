"use client";

import { useEffect } from "react";

export type InstallPrompt = Event & { prompt: () => Promise<unknown> };
declare global {
  interface Window {
    stickstoreInstall?: InstallPrompt;
  }
}

/** Chrome offers "install" once, often before the Phone app page is open. Keep it for that page's button. */
export function InstallCatcher() {
  useEffect(() => {
    const keep = (e: Event) => {
      e.preventDefault();
      window.stickstoreInstall = e as InstallPrompt;
      window.dispatchEvent(new Event("stickstore-install"));
    };
    const done = () => {
      window.stickstoreInstall = undefined;
      window.dispatchEvent(new Event("stickstore-install"));
    };
    window.addEventListener("beforeinstallprompt", keep);
    window.addEventListener("appinstalled", done);
    return () => {
      window.removeEventListener("beforeinstallprompt", keep);
      window.removeEventListener("appinstalled", done);
    };
  }, []);
  return null;
}
