"use client";

import { useState, useSyncExternalStore, useTransition } from "react";
import { addDevice } from "@/app/admin/actions/app";
import { FormMessage, type FormState } from "./form";
import { adminButton } from "./ui";

const never = () => () => {};
const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const isInstalled = () => matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

type Where = "loading" | "installed" | "ios" | "other";
const useWhere = () => useSyncExternalStore<Where>(never, () => (isInstalled() ? "installed" : isIos() ? "ios" : "other"), () => "loading");

function onInstallChange(cb: () => void) {
  window.addEventListener("stickstore-install", cb);
  return () => window.removeEventListener("stickstore-install", cb);
}

export function InstallApp() {
  const where = useWhere();
  const canInstall = useSyncExternalStore(onInstallChange, () => Boolean(window.stickstoreInstall), () => false);

  if (where === "loading") return <p className="text-sm text-ink-soft">Loading…</p>;
  if (where === "installed") return <p className="text-sm font-medium text-leaf">Installed. You are using the app now.</p>;
  if (where === "ios")
    return (
      <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-ink-soft">
        <li>Open this page in <b>Safari</b>.</li>
        <li>Tap the <b>Share</b> button, then <b>Add to Home Screen</b>.</li>
        <li>Open <b>Stickstore</b> from your home screen, sign in, and come back to this page for step 2.</li>
      </ol>
    );
  return (
    <div className="space-y-4 text-sm leading-relaxed text-ink-soft">
      {canInstall && (
        <button type="button" className={adminButton("peel")} onClick={() => window.stickstoreInstall?.prompt()}>
          Install app
        </button>
      )}
      <p>
        {canInstall ? "If the button does nothing: on" : "On"} an Android phone, open this page in <b>Chrome</b>, tap the <b>⋮</b> menu, then <b>Add to Home screen</b> and <b>Install</b>.
      </p>
    </div>
  );
}

function deviceLabel() {
  const ua = navigator.userAgent;
  const device = /iphone/i.test(ua) ? "iPhone" : isIos() ? "iPad" : /android/i.test(ua) ? "Android phone" : /windows/i.test(ua) ? "Windows computer" : /mac/i.test(ua) ? "Mac" : "Device";
  const browser = /edg/i.test(ua) ? "Edge" : /samsungbrowser/i.test(ua) ? "Samsung Internet" : /firefox/i.test(ua) ? "Firefox" : /chrome/i.test(ua) ? "Chrome" : /safari/i.test(ua) ? "Safari" : "browser";
  return `${device}, ${browser}`;
}

const toBytes = (key: string) => Uint8Array.from(atob(key.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

async function turnOn(publicKey: string): Promise<FormState> {
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window))
    return { error: isIos() ? "On iPhone, install the app first (step 1), then open it from your home screen." : "This browser can't show notifications. Try Chrome." };
  if ((await Notification.requestPermission()) !== "granted")
    return { error: "Notifications are blocked. Allow them for stickstore.pk in your phone's or browser's settings, then try again." };
  try {
    await navigator.serviceWorker.register("/admin-sw.js", { scope: "/admin", updateViaCache: "none" });
    const reg = await navigator.serviceWorker.ready;
    const key = toBytes(publicKey);
    let sub = await reg.pushManager.getSubscription();
    // Made with an older key: it would never receive anything.
    const current = sub?.options.applicationServerKey;
    if (sub && current && new Uint8Array(current).join() !== key.join()) {
      await sub.unsubscribe();
      sub = null;
    }
    sub ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    const { endpoint, keys } = sub.toJSON();
    return await addDevice({ endpoint: endpoint ?? "", p256dh: keys?.p256dh ?? "", auth: keys?.auth ?? "", label: deviceLabel() });
  } catch {
    return { error: "Could not turn on notifications. Check your internet and try again." };
  }
}

export function TurnOnNotifications({ publicKey }: { publicKey: string }) {
  const [state, setState] = useState<FormState>({});
  const [pending, start] = useTransition();
  return (
    <div>
      <p className="mb-4 text-sm leading-relaxed text-ink-soft">
        Do this on the phone that should get them. The notification shows the order number and total only, never the customer&apos;s details.
      </p>
      <button type="button" disabled={pending} className={adminButton("peel")} onClick={() => start(async () => setState(await turnOn(publicKey)))}>
        {pending ? "Turning on…" : "Turn on notifications"}
      </button>
      <FormMessage state={state} />
    </div>
  );
}
