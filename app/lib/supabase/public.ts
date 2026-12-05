import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./env";

export type PublicGroup = {
  id: string;
  name: string;
  description: string | null;
  city: string;
  country: string;
  telegram_url: string | null;
  whatsapp_url: string | null;
  discord_url: string | null;
  member_count: number;
};

export type PublicEvent = {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  city: string | null;
  address: string | null;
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

export async function listGroups(): Promise<PublicGroup[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("groups")
    .select(
      "id, name, description, city, country, telegram_url, whatsapp_url, discord_url, member_count",
    )
    .order("name", { ascending: true });

  if (error || !data) return [];
  return data;
}

export async function listEvents(): Promise<PublicEvent[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("events")
    .select("id, title, description, location, city, address, starts_at")
    .gte("starts_at", new Date().toISOString())
    .order("starts_at", { ascending: true });

  if (error || !data) return [];
  return data;
}

export async function listAllEvents(): Promise<PublicEvent[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("events")
    .select("id, title, description, location, city, address, starts_at")
    .gte("starts_at", "2026-01-01T00:00:00.000Z")
    .order("starts_at", { ascending: true });

  if (error || !data) return [];
  return data;
}
