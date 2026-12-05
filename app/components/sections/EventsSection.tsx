import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { listEvents } from "@/app/lib/supabase/public";
import Container from "../ui/Container";
import Section from "../ui/Section";
import SectionHeading from "../ui/SectionHeading";

function lang(locale: string) {
  return locale === "kz" ? "kk" : locale;
}

function eventParts(value: string, locale: string) {
  const date = new Date(value);
  const language = lang(locale);
  if (Number.isNaN(date.getTime())) {
    return { day: value, month: "", time: "" };
  }
  return {
    day: new Intl.DateTimeFormat(language, { day: "numeric" }).format(date),
    month: new Intl.DateTimeFormat(language, { month: "short" })
      .format(date)
      .replace(".", ""),
    time: new Intl.DateTimeFormat(language, { timeStyle: "short" }).format(date),
  };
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
          <table className="mt-8 w-full border-collapse text-left">
            <caption className="sr-only">{t("title")}</caption>
            <tbody>
              {events.map((event) => {
                const { day, month, time } = eventParts(event.starts_at, locale);
                return (
                  <tr key={event.id} className="border-t border-slate-200">
                    <th
                      scope="row"
                      className="w-24 py-5 pr-4 align-middle font-normal"
                    >
                      <span className="block text-4xl font-bold leading-none text-slate-900">
                        {day}
                      </span>
                      <span className="mt-1 block text-sm text-slate-500">
                        {month}
                      </span>
                    </th>
                    <td className="py-5 align-middle">
                      <span className="block text-lg font-semibold text-slate-900">
                        {event.title}
                      </span>
                      <span className="mt-1 block text-sm text-slate-500">
                        {time}
                        {event.location ? ` · ${event.location}` : ""}
                        {event.city ? ` · ${event.city}` : ""}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        <Link href="/groups" className="mt-6 inline-block underline underline-offset-4">
          {t("link")}
        </Link>
      </Container>
    </Section>
  );
}
