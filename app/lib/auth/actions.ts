"use server";

import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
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

  const fullName = text(formData, "fullName");
  const email = text(formData, "email");
  const password = String(formData.get("password") ?? "");
  if (!fullName || !email || !password) return { error: "required", ok: false };
  if (password.length < 8) return { error: "passwordShort", ok: false };

  const admin = createAdminClient();
  if (!admin) return { error: "config", ok: false };

  const { error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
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
  const description = text(formData, "description");
  if (!title || !startsAt) return { error: "required", ok: false };

  const startsAtDate = new Date(startsAt);
  if (Number.isNaN(startsAtDate.getTime())) return { error: "required", ok: false };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "config", ok: false };

  const { error } = await supabase.from("events").insert({
    title,
    description: description || null,
    location: location || null,
    starts_at: startsAtDate.toISOString(),
    created_by: adminUser.id,
  });

  if (error) return { error: "failed", ok: false };
  return { error: null, ok: true };
}
