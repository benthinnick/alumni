import { useTranslations } from "next-intl";
import Container from "../ui/Container";
import Section from "../ui/Section";
import SectionHeading from "../ui/SectionHeading";

type StoryItem = {
  title: string;
  body: string;
};

export default function StoriesSection() {
  const t = useTranslations("home.stories");
  const items = t.raw("items") as StoryItem[];

  return (
    <Section id="stories" tone="subtle" pad="homeA" scrollMargin>
      <Container size="lg" paddingX="none" align="start">
        <SectionHeading
          eyebrow={t("eyebrow")}
          title={t("title")}
          subtitle={t("intro")}
        />
        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          {items.map((item) => (
            <li
              key={item.title}
              className="border border-slate-200 bg-white p-4"
            >
              <h3 className="text-lg font-semibold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-2 leading-relaxed">{item.body}</p>
            </li>
          ))}
        </ul>
        <a href="#stay" className="mt-6 inline-block underline underline-offset-4">
          {t("link")}
        </a>
      </Container>
    </Section>
  );
}
