import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./env";

export type PublicEvent = {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  starts_at: string;
};

export function createPublicClient() {
  const env = getSupabaseEnv();
  if (!env) return null;

  return createClient(env.url, env.anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
    },
  });
}

export async function listEvents(): Promise<PublicEvent[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("events")
    .select("id, title, description, location, starts_at")
    .order("starts_at", { ascending: true });

  if (error || !data) return [];
  return data;
}
