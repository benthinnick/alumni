import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["ru", "en", "kz"],
  defaultLocale: "ru",
  // `/` always opens Russian. Accept-Language does not override the default.
  localeDetection: false,
  pathnames: {
    "/": "/",
    "/login": "/login",
    "/signup": "/signup",
    "/account": "/account",
  },
});
