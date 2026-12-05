"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { hasLocale, useLocale, useTranslations } from "next-intl";
import { cn } from "@/app/lib/cn";
import { routing } from "@/i18n/routing";

type Props = {
  className?: string;
};

function hrefForLocale(pathname: string, target: string) {
  const parts = pathname.split("/");
  if (parts.length > 1 && hasLocale(routing.locales, parts[1])) {
    parts[1] = target;
    return parts.join("/") || "/";
  }
  return `/${target}${pathname === "/" ? "" : pathname}`;
}

export default function LanguageSwitcher({ className }: Props) {
  const pathname = usePathname() || "/";
  const search = useSearchParams().toString();
  const locale = useLocale();
  const t = useTranslations("nav");

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-xs uppercase tracking-widest",
        className,
      )}
      aria-label={t("switchLanguage")}
    >
      {routing.locales.map((code, index) => (
        <span key={code} className="inline-flex items-center gap-2">
          {index > 0 ? (
            <span className="text-current opacity-40" aria-hidden>
              |
            </span>
          ) : null}
          <Link
            href={`${hrefForLocale(pathname, code)}${search ? `?${search}` : ""}`}
            hrefLang={code === "kz" ? "kk" : code}
            className={cn(
              "transition-colors",
              code === locale
                ? "font-extrabold opacity-100"
                : "opacity-70 hover:opacity-100",
            )}
            aria-current={code === locale ? "true" : undefined}
          >
            {code.toUpperCase()}
          </Link>
        </span>
      ))}
    </span>
  );
}
