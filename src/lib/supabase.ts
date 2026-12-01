import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** True once .env.local (or Vercel's environment variables) has real Supabase values. */
export const supabaseConfigured = Boolean(
  url && key && url.startsWith("http") && !url.includes("your-project")
);

/** Browser Supabase client, or null when Supabase isn't set up yet. */
export const supabase: SupabaseClient | null = supabaseConfigured
  ? createClient(url!, key!)
  : null;

export type Split = {
  id: number;
  label: string | null;
  bill_cents: number;
  tip_percent: number;
  tip_cents: number;
  total_cents: number;
  people: number;
  per_person_cents: number;
  created_at: string;
};

export function formatMoney(cents: number) {
  return (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}
