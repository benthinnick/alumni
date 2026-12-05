import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import GroupBreadcrumb from "../../../components/groups/GroupBreadcrumb";
import GroupCreateForm from "../../../components/groups/GroupCreateForm";
import Container from "../../../components/ui/Container";
import Section from "../../../components/ui/Section";
import { getSessionUser } from "@/app/lib/supabase/server";
import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "groupsPage" });
  return { title: t("create") };
}

export default async function NewGroupPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const user = await getSessionUser();
  if (!user) redirect({ href: "/login", locale });

  const t = await getTranslations("groupsPage");

  return (
    <Section pad="homeA">
      <Container size="lg" paddingX="none" align="start">
        <GroupBreadcrumb label={t("breadcrumb")} groups={t("title")} current={t("create")} />
        <h1 className="text-h2 font-bold text-slate-900">{t("create")}</h1>
        <GroupCreateForm />
      </Container>
    </Section>
  );
}
