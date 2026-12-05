"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { instagramEmbedUrls } from "@/app/lib/instagram/embeds";
import { groupLink } from "@/app/lib/groups";
import { parseProfile, parseSignup, plainText } from "./profile";
import type { FormState } from "./types";
import { createAdminClient } from "@/app/lib/supabase/admin";
import {
  createSupabaseServerClient,
  getProfile,
  getSessionUser,
} from "@/app/lib/supabase/server";

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

async function requireAdmin() {
  const user = await getSessionUser();
  if (!user) return null;
  const profile = await getProfile(user.id);
  if (profile?.role !== "admin") return null;
  return user;
}

export async function signIn(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const email = text(formData, "email");
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "required", ok: false };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "config", ok: false };

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "invalid", ok: false };

  redirect({ href: "/account", locale: await getLocale() });
  return { error: null, ok: true };
}

export async function signUp(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = parseSignup(formData);
  if (!parsed.ok) return { error: parsed.error, ok: false };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "config", ok: false };

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { data: parsed.data.profile },
  });

  if (error || !data.user) return { error: "failed", ok: false };
  if (!data.session) return { error: "confirmEmail", ok: false };

  redirect({ href: "/account", locale: await getLocale() });
  return { error: null, ok: true };
}

export async function updateProfile(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getSessionUser();
  if (!user) return { error: "forbidden", ok: false };

  const parsed = parseProfile(formData);
  if (!parsed.ok) return { error: parsed.error, ok: false };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "config", ok: false };

  const { error } = await supabase
    .from("profiles")
    .update(parsed.profile)
    .eq("id", user.id);

  if (error) return { error: "failed", ok: false };

  revalidatePath(`/${await getLocale()}`, "layout");
  return { error: null, ok: true };
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  redirect({ href: "/", locale: await getLocale() });
}

export async function createUser(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const adminUser = await requireAdmin();
  if (!adminUser) return { error: "forbidden", ok: false };

  const email = text(formData, "email");
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "required", ok: false };
  if (password.length < 8) return { error: "passwordShort", ok: false };

  const admin = createAdminClient();
  if (!admin) return { error: "config", ok: false };

  const { error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (error) return { error: "failed", ok: false };
  return { error: null, ok: true };
}

export async function createEvent(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const adminUser = await requireAdmin();
  if (!adminUser) return { error: "forbidden", ok: false };

  const title = text(formData, "title");
  const startsAt = text(formData, "startsAt");
  const location = text(formData, "location");
  const city = plainText(String(formData.get("city") ?? ""), 80);
  const address = plainText(String(formData.get("address") ?? ""), 200);
  const description = text(formData, "description");
  if (!title || !startsAt || !city || !address) return { error: "required", ok: false };

  const startsAtDate = new Date(startsAt);
  if (Number.isNaN(startsAtDate.getTime())) return { error: "required", ok: false };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "config", ok: false };

  const { error } = await supabase.from("events").insert({
    title,
    description: description || null,
    location: location || null,
    city,
    address,
    starts_at: startsAtDate.toISOString(),
    created_by: adminUser.id,
  });

  if (error) return { error: "failed", ok: false };
  return { error: null, ok: true };
}

const groupIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function createGroup(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getSessionUser();
  if (!user) return { error: "forbidden", ok: false };

  const name = plainText(String(formData.get("name") ?? ""), 80);
  const description = plainText(String(formData.get("description") ?? ""), 500);
  const city = plainText(String(formData.get("city") ?? ""), 80);
  const country = plainText(String(formData.get("country") ?? ""), 80);
  if (!name) return { error: "required", ok: false };

  const telegram = groupLink(String(formData.get("telegram") ?? ""), "telegram");
  const whatsapp = groupLink(String(formData.get("whatsapp") ?? ""), "whatsapp");
  const discord = groupLink(String(formData.get("discord") ?? ""), "discord");
  if ("error" in telegram || "error" in whatsapp || "error" in discord) {
    return { error: "invalid", ok: false };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "config", ok: false };

  const { data, error } = await supabase
    .from("groups")
    .insert({
      name,
      description: description || null,
      city: city || null,
      country: country || null,
      telegram_url: telegram.url,
      whatsapp_url: whatsapp.url,
      discord_url: discord.url,
      created_by: user.id,
    })
    .select("id")
    .single();

  if (error || !data) return { error: "failed", ok: false };

  const membership = await supabase.from("group_members").insert({
    group_id: data.id,
    user_id: user.id,
  });
  if (membership.error) return { error: "failed", ok: false };

  const interests = groupInterests(String(formData.get("interests") ?? ""));
  if (interests.length > 0) {
    const saved = await supabase.from("group_interests").insert(
      interests.map((name) => ({ group_id: data.id, name })),
    );
    if (saved.error) return { error: "failed", ok: false };
  }

  const locale = await getLocale();
  revalidatePath(`/${locale}/groups`);
  redirect({ href: { pathname: "/groups/[id]", params: { id: data.id } }, locale });
  return { error: null, ok: true };
}

function groupInterests(value: string) {
  const seen = new Set<string>();
  const names: string[] = [];
  for (const part of value.split(",")) {
    const name = plainText(part, 40);
    const key = name.toLowerCase();
    if (!name || seen.has(key)) continue;
    seen.add(key);
    names.push(name);
    if (names.length === 8) break;
  }
  return names;
}

async function changeMembership(formData: FormData, join: boolean) {
  const user = await getSessionUser();
  const locale = await getLocale();
  if (!user) {
    redirect({ href: "/login", locale });
    return;
  }

  const groupId = text(formData, "groupId");
  if (!groupIdPattern.test(groupId)) return;

  const supabase = await createSupabaseServerClient();
  if (!supabase) return;

  const query = supabase.from("group_members");
  const { error } = join
    ? await query.insert({ group_id: groupId, user_id: user.id })
    : await query.delete().eq("group_id", groupId).eq("user_id", user.id);

  if (!error) {
    revalidatePath(`/${locale}/groups`);
    revalidatePath(`/${locale}/groups/${groupId}`);
  }
}

export async function joinGroup(formData: FormData) {
  await changeMembership(formData, true);
}

export async function leaveGroup(formData: FormData) {
  await changeMembership(formData, false);
}

export async function createInstagramEmbed(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const adminUser = await requireAdmin();
  if (!adminUser) return { error: "forbidden", ok: false };

  const [permalink] = instagramEmbedUrls([String(formData.get("permalink") ?? "")]);
  if (!permalink) return { error: "invalid", ok: false };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "config", ok: false };

  const { error } = await supabase.from("instagram_embeds").insert({
    permalink,
    created_by: adminUser.id,
  });
  if (error) return { error: "failed", ok: false };

  revalidatePath(`/${await getLocale()}`, "layout");
  return { error: null, ok: true };
}

export async function deleteInstagramEmbed(formData: FormData) {
  const adminUser = await requireAdmin();
  const locale = await getLocale();
  if (!adminUser) redirect({ href: "/login", locale });

  const id = text(formData, "id");
  if (!groupIdPattern.test(id)) return;

  const supabase = await createSupabaseServerClient();
  if (!supabase) return;

  const { error } = await supabase.from("instagram_embeds").delete().eq("id", id);
  if (!error) revalidatePath(`/${locale}`, "layout");
}
