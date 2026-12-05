import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { isSupabaseConfigured } from "@/app/lib/supabase/env";
import { getSessionUser } from "@/app/lib/supabase/server";
import Container from "../../components/ui/Container";
import Section from "../../components/ui/Section";
import SignupForm from "./SignupForm";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "auth.signup" });
  return { title: t("title") };
}

export default async function SignupPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("auth.signup");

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
  if (user) redirect({ href: "/account", locale });

  return (
    <Section pad="homeA">
      <Container size="lg" paddingX="none" align="start">
        <h1 className="text-h2 font-bold text-slate-900">{t("title")}</h1>
        <SignupForm />
      </Container>
    </Section>
  );
}
