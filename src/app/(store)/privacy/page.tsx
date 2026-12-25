import type { Metadata } from "next";
import { PolicyPage } from "@/components/policy/policy-page";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What STICKSTORE asks for when you order, what we use it for, and what other shoppers can see.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <PolicyPage
      href="/privacy"
      title="Your details stay with your order."
      intro="We ask only for what we need to print your order and get it to your door. You don't need an account."
      sections={[
        {
          title: "What we ask for",
          body: (
            <ul>
              <li>Your name, phone number and delivery address.</li>
              <li>A separate WhatsApp number, email or note, only if you want to add one.</li>
              <li>For custom prints, the photo or design you send us on WhatsApp.</li>
            </ul>
          ),
        },
        {
          title: "What we use it for",
          body: (
            <>
              <p>To confirm your order, print it, deliver it, and help you if something goes wrong. The courier gets your name, phone number and address so they can deliver.</p>
              <p>We don&apos;t sell your details.</p>
            </>
          ),
        },
        {
          title: "What other shoppers see",
          body: (
            <p>
              Product pages can show recent orders with a <strong>first name, city and product</strong>. Never your phone number, address or full name. Don&apos;t want to appear there? Tell us on WhatsApp.
            </p>
          ),
        },
        {
          title: "What's kept on your phone",
          body: (
            <p>
              Your bag is saved in your own browser so it&apos;s still there when you come back. Clearing your browser data removes it.
            </p>
          ),
        },
        {
          title: "Stopping fake orders",
          body: (
            <p>
              When you order, we keep a scrambled code made from your internet address, to notice many fake orders from one place. It&apos;s used for up to two days and we can&apos;t read your address back from it.
            </p>
          ),
        },
        ...(siteConfig.metaPixelId
          ? [
              {
                title: "Facebook and Instagram ads",
                body: (
                  <>
                    <p>
                      We use the Meta Pixel to see which of our ads bring orders. It tells Meta which pages and products you open, what you add to your bag, and the products and price when you order. It uses cookies, and Meta may link this to your Facebook or Instagram account.
                    </p>
                    <p>We don&apos;t send Meta your name, phone number or address.</p>
                  </>
                ),
              },
            ]
          : []),
        {
          title: "Who helps us run the store",
          body: <p>The website runs on Hostinger and orders are stored with Supabase. Chats and photos you send us go through WhatsApp.</p>,
        },
        {
          title: "See or delete your details",
          body: <p>Message us on WhatsApp from the number you ordered with, and we&apos;ll show you, correct or delete what we have about you.</p>,
        },
      ]}
    />
  );
}
