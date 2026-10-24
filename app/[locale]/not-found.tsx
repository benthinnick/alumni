import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Container from "../components/ui/Container";
import Section from "../components/ui/Section";

export default function NotFound() {
  const t = useTranslations("notFound");

  return (
    <Section pad="homeA">
      <Container size="lg" paddingX="none" align="start">
        <h1 className="text-h2 font-bold text-slate-900">{t("title")}</h1>
        <p className="mt-4 max-w-2xl leading-relaxed">{t("body")}</p>
        <Link href="/" className="mt-6 inline-block underline underline-offset-4">
          {t("home")}
        </Link>
      </Container>
    </Section>
  );
}
