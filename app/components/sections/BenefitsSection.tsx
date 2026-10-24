import { useTranslations } from "next-intl";
import Container from "../ui/Container";
import Section from "../ui/Section";
import SectionHeading from "../ui/SectionHeading";

type BenefitItem = {
  title: string;
  body: string;
};

export default function BenefitsSection() {
  const t = useTranslations("home.benefits");
  const items = t.raw("items") as BenefitItem[];

  return (
    <Section id="benefits" tone="default" pad="homeA" scrollMargin>
      <Container size="lg" paddingX="none" align="start">
        <SectionHeading
          eyebrow={t("eyebrow")}
          title={t("title")}
          subtitle={t("intro")}
        />
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {items.map((item) => (
            <li key={item.title} className="border border-slate-200 p-4">
              <h3 className="text-lg font-semibold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-2 leading-relaxed">{item.body}</p>
            </li>
          ))}
        </ul>
        <a
          href="#groups"
          className="mt-6 inline-block underline underline-offset-4"
        >
          {t("link")}
        </a>
      </Container>
    </Section>
  );
}
