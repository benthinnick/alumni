import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { sectionNav } from "@/app/lib/sectionNav";
import AccountMenu from "./AccountMenu";
import LanguageSwitcher from "./LanguageSwitcher";
import Container from "./ui/Container";

const linkClass =
  "text-sm text-slate-700 underline-offset-4 hover:text-slate-950 hover:underline";

export default function Navbar({ accountLabel }: { accountLabel: string | null }) {
  const t = useTranslations("nav");
  const locale = useLocale();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <Container
        size="lg"
        className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4"
      >
        <a href={`/${locale}#hero`} className="font-bold text-slate-900">
          {t("brand")}
        </a>
        <nav aria-label={t("menu")}>
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {sectionNav.map((item) => (
              <li key={item.id}>
                {"href" in item ? (
                  <Link href={item.href} className={linkClass}>
                    {t(item.key)}
                  </Link>
                ) : (
                  <a href={`/${locale}#${item.id}`} className={linkClass}>
                    {t(item.key)}
                  </a>
                )}
              </li>
            ))}
            <li>
              {accountLabel ? (
                <AccountMenu label={accountLabel} />
              ) : (
                <Link href="/login" className={linkClass}>
                  {t("signIn")}
                </Link>
              )}
            </li>
          </ul>
        </nav>
        <LanguageSwitcher />
      </Container>
    </header>
  );
}
