import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Container from "../ui/Container";
import Section from "../ui/Section";
import SectionHeading from "../ui/SectionHeading";

const linkClass =
  "inline-flex items-center justify-center px-4 py-2 text-sm font-semibold underline-offset-4";

export default function Hero() {
  const t = useTranslations("home.hero");

  return (
    <Section id="hero" tone="contrast" pad="homeA" scrollMargin>
      <Container
        size="lg"
        paddingX="none"
        align="start"
        className="grid items-center gap-10 lg:grid-cols-2"
      >
        <div>
          <SectionHeading
            eyebrow={t("eyebrow")}
            title={t("title")}
            subtitle={t("subtitle")}
            titleAs="h1"
            onDark
          />
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/events"
              className={`${linkClass} bg-white text-slate-900 hover:bg-slate-100`}
            >
              {t("primary")}
            </Link>
            <a
              href="#stay"
              className={`${linkClass} border border-white/40 text-white hover:bg-white/10`}
            >
              {t("secondary")}
            </a>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <img
            src="/images/hero-navy.svg"
            alt=""
            width={1200}
            height={640}
            className="col-span-2 h-48 w-full sm:h-64"
          />
          <img
            src="/images/hero-sand.svg"
            alt=""
            width={640}
            height={400}
            className="h-28 w-full sm:h-36"
          />
          <img
            src="/images/hero-olive.svg"
            alt=""
            width={640}
            height={400}
            className="h-28 w-full sm:h-36"
          />
        </div>
      </Container>
    </Section>
  );
}
