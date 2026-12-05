import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import PageHero from "../../components/sections/PageHero";
import Container from "../../components/ui/Container";
import Section from "../../components/ui/Section";
import { merchandise } from "@/app/lib/merchandise";
import { routing } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "merchandisePage" });
  return { title: t("title") };
}

export default async function MerchandisePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("merchandisePage");

  return (
    <>
      <PageHero title={t("title")} intro={t("intro")} compact />
      <Section pad="homeA">
        <Container size="lg" paddingX="none" align="start">
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {merchandise.map((item) => (
            <li key={item.id} className="border border-slate-200 bg-white">
              <img
                src={item.image}
                alt=""
                width={400}
                height={400}
                className="aspect-square w-full bg-slate-100"
              />
              <h2 className="px-4 py-3 text-base font-semibold text-slate-900">
                {t(`items.${item.id}`)}
              </h2>
            </li>
          ))}
          </ul>
        </Container>
      </Section>
    </>
  );
}
