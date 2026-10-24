import { useTranslations } from "next-intl";
import Container from "../ui/Container";
import Section from "../ui/Section";
import SectionHeading from "../ui/SectionHeading";

export default function GroupsSection() {
  const t = useTranslations("home.groups");

  return (
    <Section id="groups" tone="muted" pad="homeA" scrollMargin>
      <Container size="lg" paddingX="none" align="start">
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")} />
        <p className="max-w-2xl leading-relaxed">{t("body")}</p>
        <a
          href="#stories"
          className="mt-6 inline-block underline underline-offset-4"
        >
          {t("link")}
        </a>
      </Container>
    </Section>
  );
}
