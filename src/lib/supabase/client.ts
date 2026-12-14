"use client";

import { createBrowserClient } from "@supabase/ssr";
import { supabaseAnonKey, supabaseUrl } from "./env";

/** Browser client — used only for admin auth UI. All writes go through server actions. */
export function createClient() {
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
