import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["ru", "en", "kz"],
  defaultLocale: "ru",
  // `/` always opens Russian. Accept-Language does not override the default.
  localeDetection: false,
  pathnames: {
    "/": "/",
    "/events": "/events",
    "/merchandise": "/merchandise",
    "/groups": "/groups",
    "/groups/new": "/groups/new",
    "/groups/[id]": "/groups/[id]",
    "/login": "/login",
    "/signup": "/signup",
    "/account": "/account",
  },
});
