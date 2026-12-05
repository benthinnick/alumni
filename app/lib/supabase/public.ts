import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./env";

export type PublicGroup = {
  id: string;
  name: string;
  description: string | null;
  city: string | null;
  country: string | null;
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

export async function listInstagramEmbeds(): Promise<{ id: string; permalink: string }[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("instagram_embeds")
    .select("id, permalink")
    .order("created_at", { ascending: true });

  if (error || !data) return [];
  return data;
}

export type GroupMember = {
  user_id: string;
  first_name: string | null;
  surname: string | null;
  is_leader: boolean;
};

const groupColumns =
  "id, name, description, city, country, telegram_url, whatsapp_url, discord_url, member_count";

export async function getGroup(id: string): Promise<PublicGroup | null> {
  const supabase = createPublicClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("groups")
    .select(groupColumns)
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  return data;
}

export async function listGroupInterests(id: string): Promise<string[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("group_interests")
    .select("name")
    .eq("group_id", id)
    .order("name", { ascending: true });

  if (error || !data) return [];
  return data.map((row) => row.name);
}

export async function listGroupRoster(id: string): Promise<GroupMember[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase.rpc("group_roster", { target: id });
  if (error || !data) return [];
  return data;
}

export const GROUP_PAGE_SIZE = 10;

export type ListedGroup = PublicGroup & {
  interests: string[];
};

export async function searchGroups(
  term: string,
  page: number,
): Promise<{ total: number; groups: ListedGroup[] }> {
  const supabase = createPublicClient();
  const empty = { total: 0, groups: [] };
  if (!supabase) return empty;

  const { data, error } = await supabase.rpc("search_groups", {
    term,
    page_number: page,
    page_size: GROUP_PAGE_SIZE,
  });
  if (error || !data || typeof data !== "object") return empty;

  const payload = data as { total?: number; groups?: ListedGroup[] };
  const groups = Array.isArray(payload.groups) ? payload.groups : [];
  return {
    total: Number(payload.total ?? 0),
    groups: groups.map((group) => ({
      ...group,
      interests: Array.isArray(group.interests) ? group.interests : [],
    })),
  };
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
