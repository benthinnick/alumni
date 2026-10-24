import { useTranslations } from "next-intl";
import Container from "../ui/Container";
import Section from "../ui/Section";
import SectionHeading from "../ui/SectionHeading";

const linkClass =
  "inline-flex items-center justify-center px-4 py-2 text-sm font-semibold underline-offset-4";

export default function Hero() {
  const t = useTranslations("home.hero");

  return (
    <Section id="hero" tone="contrast" pad="homeA" scrollMargin>
      <Container size="lg" paddingX="none" align="start">
        <SectionHeading
          eyebrow={t("eyebrow")}
          title={t("title")}
          subtitle={t("subtitle")}
          titleAs="h1"
          onDark
        />
        <div className="mt-8 flex flex-wrap gap-4">
          <a
            href="#events"
            className={`${linkClass} bg-white text-slate-900 hover:bg-slate-100`}
          >
            {t("primary")}
          </a>
          <a
            href="#stay"
            className={`${linkClass} border border-white/40 text-white hover:bg-white/10`}
          >
            {t("secondary")}
          </a>
        </div>
      </Container>
    </Section>
  );
}
