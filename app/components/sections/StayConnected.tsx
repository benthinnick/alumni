import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Container from "../ui/Container";
import Section from "../ui/Section";
import SectionHeading from "../ui/SectionHeading";

export default function StayConnected() {
  const t = useTranslations("home.stay");

  return (
    <Section id="stay" tone="contrast" pad="homeA" scrollMargin>
      <Container size="lg" paddingX="none" align="start">
        <SectionHeading
          eyebrow={t("eyebrow")}
          title={t("title")}
          subtitle={t("body")}
          onDark
        />
        <Link
          href="/login"
          className="mt-6 inline-flex items-center bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100"
        >
          {t("link")}
        </Link>
      </Container>
    </Section>
  );
}
