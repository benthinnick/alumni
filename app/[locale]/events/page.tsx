import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import EventCalendar from "../../components/events/EventCalendar";
import PageHero from "../../components/sections/PageHero";
import Container from "../../components/ui/Container";
import Section from "../../components/ui/Section";
import { routing } from "@/i18n/routing";
import { listAllEvents } from "@/app/lib/supabase/public";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "eventsPage" });
  return { title: t("title") };
}

export default async function EventsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("eventsPage");
  const events = await listAllEvents();

  return (
    <>
      <PageHero title={t("title")} intro={t("intro")} />
      <Section pad="homeA">
        <Container size="lg" paddingX="none" align="start">
          <EventCalendar events={events} />
        </Container>
      </Section>
    </>
  );
}
