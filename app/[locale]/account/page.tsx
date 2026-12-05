import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { signOut } from "@/app/lib/auth/actions";
import { isSupabaseConfigured } from "@/app/lib/supabase/env";
import { listInstagramEmbeds } from "@/app/lib/supabase/public";
import { getProfile, getSessionUser } from "@/app/lib/supabase/server";
import Container from "../../components/ui/Container";
import Section from "../../components/ui/Section";
import AccountForms from "./AccountForms";
import ProfileForm from "./ProfileForm";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "auth.account" });
  return { title: t("title") };
}

export default async function AccountPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("auth.account");

  if (!isSupabaseConfigured()) {
    const config = await getTranslations("auth");
    return (
      <Section pad="homeA">
        <Container size="lg" paddingX="none" align="start">
          <h1 className="text-h2 font-bold text-slate-900">{t("title")}</h1>
          <p className="mt-4 max-w-2xl leading-relaxed">{config("notConfigured")}</p>
        </Container>
      </Section>
    );
  }

  const user = await getSessionUser();
  if (!user) {
    redirect({ href: "/login", locale });
    return null;
  }

  const profile = await getProfile(user.id);
  const email = profile?.email || user.email || "";

  return (
    <Section pad="homeA">
      <Container size="lg" paddingX="none" align="start">
        <h1 className="text-h2 font-bold text-slate-900">{t("title")}</h1>
        <p className="mt-4 leading-relaxed">{t("signedIn", { email })}</p>
        <h2 className="mt-8 text-xl font-bold text-slate-900">{t("details")}</h2>
        <ProfileForm
          email={email}
          firstName={profile?.first_name ?? ""}
          surname={profile?.surname ?? ""}
          nickname={profile?.nickname ?? ""}
          graduationYear={profile?.graduation_year?.toString() ?? ""}
          classLetter={profile?.class ?? ""}
          occupation={profile?.occupation ?? ""}
          education={profile?.education ?? ""}
        />
        <form action={signOut} className="mt-6">
          <button
            type="submit"
            className="border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100"
          >
            {t("signOut")}
          </button>
        </form>
        {profile?.role === "admin" ? (
          <AccountForms embeds={await listInstagramEmbeds()} />
        ) : (
          <p className="mt-8 max-w-2xl leading-relaxed">{t("memberNote")}</p>
        )}
      </Container>
    </Section>
  );
}
