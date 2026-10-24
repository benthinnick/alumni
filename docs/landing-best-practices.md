# Landing page best practices

Shared guide for Aerol and Alumni. Aerol is the implementation blueprint: a statically generated App Router page, split into server sections, with copy in `messages/{locale}.json`.

## Aerol blueprint

The home page is an ordered list of sections, not one large file. [`app/[locale]/page.tsx`](../app/[locale]/page.tsx) renders Hero, then About, Services, and Contact. The locale layout in [`app/[locale]/layout.tsx`](../app/[locale]/layout.tsx) owns `<html lang={locale}>`, the navbar, `<main>`, and the footer. The root layout only imports global CSS and returns `children`, so the active locale can set `lang`.

Locale routing:

- [`i18n/routing.ts`](../i18n/routing.ts) — `ru`, `en`, `kz`, default `ru`, shared pathnames.
- [`i18n/request.ts`](../i18n/request.ts) — loads `messages/{locale}.json`.
- [`i18n/navigation.ts`](../i18n/navigation.ts) — locale-aware `Link`, `usePathname`, and `redirect`.
- [`proxy.ts`](../proxy.ts) — `next-intl` middleware. Prefixed URLs such as `/ru` and `/en`.

UI primitives live in `app/components/ui`:

- `Section` — tone (`default`, `subtle`, `muted`, `contrast`) and vertical rhythm (`py-12`). Home bands use `px-[6vw]`.
- `Container` — max width, horizontal padding, alignment.
- `SectionHeading` and `Eyebrow` — one heading pattern per band.

`"use client"` stays on interactive pieces (language switcher, scroll-aware navbar, carousels). Sections read one message namespace with `useTranslations` and stay server components.

Do not copy product-specific pieces between apps: Aerol’s contact form, service catalog, brand colors, and `output: "export"` are not part of the landing-page pattern.

## Alumni information architecture

Oxford and Cambridge alumni homepages use the same blocks, in this order. Stub sections should follow it. Do not copy their names, logos, or prose.

Sources: [Cambridge Alumni](https://www.alumni.cam.ac.uk/), [Oxford Alumni home](https://www.alumni.ox.ac.uk/home), [Oxford benefits](https://www.alumni.ox.ac.uk/my-oxford/alumni-benefits), [Oxford groups](https://www.alumni.ox.ac.uk/alumni-groups), [ox.ac.uk/alumni](https://www.ox.ac.uk/alumni).

1. **Feature / welcome** — one `h1`, a short promise, a primary action (events) and a secondary action (update details). Cambridge leads with a featured campaign. Oxford leads with the lifelong community.
2. **One editorial story** — a single highlighted article (Oxford “Off the Shelf”, Cambridge “Voices”).
3. **Featured events** — a short list: festival, talks, welcome socials.
4. **Benefits** — card, journals, book club, careers (Oxford benefits and Cambridge CAMCard, journals, and book club).
5. **Find a group** — regional and interest networks.
6. **Stories** — a small set of alumni profiles.
7. **Stay connected** — account, contact details, and preferences (Oxford “My Oxford”; Aerol’s closing CTA band).

Navigation anchors: News, Events, Benefits, Groups, Stories, plus a sign-in stub. The footer repeats those links.

## Next.js landing pages

From the [Next.js production checklist](https://nextjs.org/docs/app/guides/production-checklist) and current App Router guidance for marketing pages.

### Rendering

- Server Components are the default. They add no client JavaScript. Keep `"use client"` on the smallest interactive island.
- A landing page has no per-request data. `cookies()`, `headers()`, and `searchParams` opt the route into dynamic rendering. Do not call them on the page or in the root layout.
- Locale routes are prerendered with `generateStaticParams`. After `next build`, those routes should be static (`○`), not dynamic (`ƒ`).
- Use `next/link` (via `i18n/navigation` when the app is localized) so routes prefetch. Same-page section jumps are normal `<a href="#id">` links.
- Share the shell in a layout. Add `error.tsx` and `not-found.tsx` when a route needs them.

### Metadata and SEO

- Set `metadataBase` to an absolute site URL.
- Each page has a unique `title` and `description` through the Metadata API. Localized pages use `generateMetadata`.
- Self-referencing canonical URL.
- Open Graph title and description.
- `alternates.languages` for every locale, plus `x-default` pointing at the default locale. Aerol and Alumni use route codes `ru`, `en`, and `kz`. The Kazakh language tag is `kk`, so `<html lang>` and the hreflang key are `kk` while the URL stays `/kz`.
- One intent per URL. Stub pages should not pretend to be many thin variants.

### Content structure and accessibility

- One `h1` on the page. Later sections use `h2`, and cards use `h3`.
- Skip link as the first focusable control, targeting `<main id="main">`.
- `lang` on `<html>` matches the active language.
- Link text says where it goes. Decorative text is not a link.
- Visible `:focus-visible` outline. Do not remove outlines without a replacement.
- Images, when added, need real `alt` text. The hero is the LCP element: `next/image` with `priority` on that image only, plus `width`, `height`, and `sizes`. Do not mark a row of cards `priority`.
- `next/font` self-hosts the face. Use `display: "swap"` and include `latin` and `cyrillic` so Russian and Kazakh do not fall back to a mismatched face.
- Color contrast holds on light bands and on dark CTA bands. Do not flip the whole page with `prefers-color-scheme` unless every band is designed for it.

### Performance

- Targets: LCP under 2.5s, INP under 200ms, CLS under 0.1.
- Reserve space for images and keep font fallbacks close to the final face so layout does not jump.
- No hero image yet is better than a placeholder file marked `priority`. Add `priority` only when the real asset exists.
- Third-party scripts, if any, go through `next/script` and stay off the landing critical path.
- Check the production build with `next build`, then `next start`, before judging speed. Lighthouse in a private window is a lab check, not field data.

## Applying this

1. Add a section component under `app/components/sections`.
2. Put its strings in every `messages/{locale}.json` file under one namespace.
3. Render it from the locale home page in the order above.
4. Keep the section a server component unless it needs state or browser events.
