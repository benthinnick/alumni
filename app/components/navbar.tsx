import { useTranslations } from "next-intl";
import { sectionNav } from "@/app/lib/sectionNav";
import LanguageSwitcher from "./LanguageSwitcher";
import Container from "./ui/Container";

const linkClass =
  "text-sm text-slate-700 underline-offset-4 hover:text-slate-950 hover:underline";

export default function Navbar() {
  const t = useTranslations("nav");

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <Container
        size="lg"
        className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4"
      >
        <a href="#hero" className="font-bold text-slate-900">
          {t("brand")}
        </a>
        <nav aria-label={t("menu")}>
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-2">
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
        <LanguageSwitcher />
      </Container>
    </header>
  );
}
