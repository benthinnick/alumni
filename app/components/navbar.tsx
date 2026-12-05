"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/app/lib/cn";
import { sectionNav } from "@/app/lib/sectionNav";
import AccountMenu from "./AccountMenu";
import LanguageSwitcher from "./LanguageSwitcher";
import Container from "./ui/Container";

function onHero(pathname: string, locale: string) {
  const prefix = `/${locale}`;
  if (pathname !== prefix && !pathname.startsWith(`${prefix}/`)) return false;
  const rest = pathname.slice(prefix.length).replace(/^\//, "");
  return rest === "" || rest === "events" || rest === "merchandise" || rest === "groups";
}

function isCurrent(pathname: string, locale: string, href: string) {
  const path = `/${locale}${href === "/" ? "" : href}`;
  if (href === "/") return pathname === path;
  return pathname === path || pathname.startsWith(`${path}/`);
}

export default function Navbar({ accountLabel }: { accountLabel: string | null }) {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname() || "/";
  const [scrolled, setScrolled] = useState(false);
  const hero = onHero(pathname, locale);
  const solid = !hero || scrolled;

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  function linkClass(href: string) {
    return cn(
      "text-sm underline-offset-4 hover:underline",
      isCurrent(pathname, locale, href) && "font-extrabold underline",
      solid ? "text-slate-900" : "text-white",
    );
  }

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-colors",
        solid ? "border-b border-slate-200 bg-white text-slate-900" : "text-white",
      )}
    >
      <Container
        size="lg"
        className="flex flex-col gap-2 py-3 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-x-6 sm:py-4"
      >
        <div className="flex items-center justify-between gap-4 sm:contents">
          <a href={`/${locale}#hero`} className="font-bold text-current sm:justify-self-start">
            {t("brand")}
          </a>
          <div className="flex min-w-0 items-center justify-end gap-x-4 sm:col-start-3 sm:gap-x-6">
            <LanguageSwitcher />
            {accountLabel ? (
              <AccountMenu label={accountLabel} />
            ) : (
              <Link href="/login" className={linkClass("/login")}>
                {t("signIn")}
              </Link>
            )}
          </div>
        </div>
        <nav aria-label={t("menu")} className="sm:col-start-2 sm:row-start-1">
          <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <li>
              <Link href="/" className={linkClass("/")} aria-current={isCurrent(pathname, locale, "/") ? "page" : undefined}>
                {t("home")}
              </Link>
            </li>
            {sectionNav.filter((item) => item.id !== "stories").map((item) => (
              <li key={item.id}>
                {"href" in item ? (
                  <Link
                    href={item.href}
                    className={linkClass(item.href)}
                    aria-current={isCurrent(pathname, locale, item.href) ? "page" : undefined}
                  >
                    {t(item.key)}
                  </Link>
                ) : (
                  <a href={`/${locale}#${item.id}`} className={linkClass(`#${item.id}`)}>
                    {t(item.key)}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </header>
  );
}
