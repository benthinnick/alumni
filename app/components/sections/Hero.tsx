import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import PageHero from "./PageHero";

const linkClass =
  "inline-flex items-center justify-center px-4 py-2 text-sm font-semibold underline-offset-4";

export default function Hero() {
  const t = useTranslations("home.hero");

  return (
    <PageHero
      id="hero"
      eyebrow={t("eyebrow")}
      title={t("title")}
      intro={t("subtitle")}
    >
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
    </PageHero>
  );
}
