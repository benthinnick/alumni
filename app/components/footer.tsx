import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { sectionNav } from "@/app/lib/sectionNav";
import LanguageSwitcher from "./LanguageSwitcher";
import Container from "./ui/Container";

const linkClass =
  "text-sm text-slate-200 underline-offset-4 hover:text-white hover:underline";

export default function Footer({ signedIn }: { signedIn: boolean }) {
  const t = useTranslations("nav");
  const footer = useTranslations("footer");
  const locale = useLocale();

  return (
    <footer className="border-t border-white/10 bg-slate-950 text-slate-200">
      <Container size="lg" className="flex flex-col gap-6 py-10">
        <p className="font-bold text-white">{t("brand")}</p>
        <p>{footer("address")}</p>
        <nav aria-label={t("menu")}>
          <ul className="flex flex-wrap gap-x-4 gap-y-2">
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
              {signedIn ? (
                <Link href="/account" className={linkClass}>
                  {t("account")}
                </Link>
              ) : (
                <Link href="/login" className={linkClass}>
                  {t("signIn")}
                </Link>
              )}
            </li>
          </ul>
        </nav>
        <LanguageSwitcher className="text-white" />
        <p className="text-sm text-slate-400">{footer("rights")}</p>
      </Container>
    </footer>
  );
}
