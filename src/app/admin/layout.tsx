import type { Metadata, Viewport } from "next";
import { InstallCatcher } from "@/components/admin/install-catcher";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · STICKSTORE Admin" },
  robots: { index: false, follow: false },
  // Makes the admin panel installable as a phone app. The shop itself is not affected.
  manifest: "/admin-app/app.webmanifest",
  appleWebApp: { capable: true, title: "Stickstore", statusBarStyle: "black" },
  icons: { apple: [{ url: "/admin-app/apple-touch-icon.png", sizes: "180x180", type: "image/png" }] },
};

export const viewport: Viewport = { themeColor: "#111111" };

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-paper">
      <InstallCatcher />
      {children}
    </div>
  );
}
