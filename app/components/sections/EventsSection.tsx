import { getLocale, getTranslations } from "next-intl/server";
import { listEvents } from "@/app/lib/supabase/public";
import Container from "../ui/Container";
import Section from "../ui/Section";
import SectionHeading from "../ui/SectionHeading";

function formatWhen(value: string, locale: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const lang = locale === "kz" ? "kk" : locale;
  return new Intl.DateTimeFormat(lang, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default async function EventsSection() {
  const t = await getTranslations("home.events");
  const locale = await getLocale();
  const events = await listEvents();

  return (
    <Section id="events" tone="subtle" pad="homeA" scrollMargin>
      <Container size="lg" paddingX="none" align="start">
        <SectionHeading
          eyebrow={t("eyebrow")}
          title={t("title")}
          subtitle={t("intro")}
        />
        {events.length === 0 ? (
          <p className="mt-8 leading-relaxed">{t("empty")}</p>
        ) : (
          <ul className="mt-8 grid gap-4">
            {events.map((event) => (
              <li
                key={event.id}
                className="border border-slate-200 bg-white p-4"
              >
                <h3 className="text-lg font-semibold text-slate-900">
                  {event.title}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {formatWhen(event.starts_at, locale)}
                  {event.location ? ` · ${event.location}` : ""}
                </p>
                {event.description ? (
                  <p className="mt-2 leading-relaxed">{event.description}</p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        <a
          href="#benefits"
          className="mt-6 inline-block underline underline-offset-4"
        >
          {t("link")}
        </a>
      </Container>
    </Section>
  );
}
