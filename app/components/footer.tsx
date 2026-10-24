import { useTranslations } from "next-intl";
import { sectionNav } from "@/app/lib/sectionNav";
import LanguageSwitcher from "./LanguageSwitcher";
import Container from "./ui/Container";

const linkClass =
  "text-sm text-slate-200 underline-offset-4 hover:text-white hover:underline";

export default function Footer() {
  const t = useTranslations("nav");
  const footer = useTranslations("footer");

  return (
    <footer className="border-t border-white/10 bg-slate-950 text-slate-200">
      <Container size="lg" className="flex flex-col gap-6 py-10">
        <p className="font-bold text-white">{t("brand")}</p>
        <p>{footer("address")}</p>
        <nav aria-label={t("menu")}>
          <ul className="flex flex-wrap gap-x-4 gap-y-2">
            {sectionNav.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} className={linkClass}>
                  {t(item.key)}
                </a>
              </li>
            ))}
            <li>
              <a href="#stay" className={linkClass}>
                {t("signIn")}
              </a>
            </li>
          </ul>
        </nav>
        <LanguageSwitcher className="text-white" />
        <p className="text-sm text-slate-400">{footer("rights")}</p>
      </Container>
    </footer>
  );
}
