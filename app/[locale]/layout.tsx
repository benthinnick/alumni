import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import Footer from "../components/footer";
import Navbar from "../components/navbar";
import { fontRootClassName, fontRootStyle } from "../fonts";
import { getProfile, getSessionUser } from "@/app/lib/supabase/server";
import { routing } from "@/i18n/routing";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

function htmlLang(locale: string) {
  return locale === "kz" ? "kk" : locale;
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale,
    namespace: "localeLayout",
  });

  return {
    metadataBase: new URL(siteUrl),
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `/${locale}`,
      languages: {
        ru: "/ru",
        en: "/en",
        // Route segment is `kz` to match Aerol. `kk` is the Kazakh language tag.
        kk: "/kz",
        "x-default": "/ru",
      },
    },
    openGraph: {
      title: t("title"),
      description: t("description"),
      url: `/${locale}`,
      type: "website",
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const t = await getTranslations("nav");
  const user = await getSessionUser();
  const profile = user ? await getProfile(user.id) : null;
  const signedIn = Boolean(user);
  const named = [profile?.surname, profile?.first_name].filter(Boolean).join(" ");
  const accountLabel = signedIn ? named || profile?.email || user?.email || "" : null;

  return (
    <html
      lang={htmlLang(locale)}
      className={`${fontRootClassName} h-full antialiased`}
      style={fontRootStyle}
    >
      <body className="flex min-h-full flex-col">
        <NextIntlClientProvider>
          <a href="#main" className="skip-link">
            {t("skip")}
          </a>
          <Navbar accountLabel={accountLabel} />
          <main id="main" className="flex-1 pt-24">
            {children}
          </main>
          <Footer signedIn={signedIn} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
