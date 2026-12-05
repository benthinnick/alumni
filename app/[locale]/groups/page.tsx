import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import PageHero from "../../components/sections/PageHero";
import Container from "../../components/ui/Container";
import Section from "../../components/ui/Section";
import { joinGroup, leaveGroup } from "@/app/lib/auth/actions";
import { displayGroupLink } from "@/app/lib/groups";
import { getSessionUser, listMyGroupIds } from "@/app/lib/supabase/server";
import { GROUP_PAGE_SIZE, searchGroups } from "@/app/lib/supabase/public";
import { Link, redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

function groupListHref(query: string, page: number) {
  const search: Record<string, string> = {};
  if (query) search.q = query;
  if (page > 1) search.page = String(page);
  return { pathname: "/groups" as const, query: search };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "groupsPage" });
  return { title: t("title") };
}

export default async function GroupsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const { q, page: pageParam } = await searchParams;
  const query = (q ?? "").trim().slice(0, 80);
  const requested = /^\d+$/.test(pageParam ?? "") ? Number(pageParam) : 1;
  const page = requested > 0 ? requested : 1;

  const t = await getTranslations("groupsPage");
  const [{ groups, total }, mine, user] = await Promise.all([
    searchGroups(query, page),
    listMyGroupIds(),
    getSessionUser(),
  ]);
  const pageCount = total === 0 ? 0 : Math.ceil(total / GROUP_PAGE_SIZE);
  if (pageCount > 0 && page > pageCount) {
    redirect({ href: groupListHref(query, pageCount), locale });
  }
  const joined = new Set(mine);

  return (
    <>
      <PageHero title={t("title")} intro={t("intro")} />
      <Section pad="homeA">
        <Container size="lg" paddingX="none" align="start">
        {user ? null : (
          <p className="mb-6">
            <Link href="/login" className="underline underline-offset-4">
              {t("signInLink")}
            </Link>{" "}
            {t("signIn")}
          </p>
        )}
        <form method="get" className="flex max-w-xl gap-2">
          <label className="sr-only" htmlFor="group-search">
            {t("search")}
          </label>
          <input
            id="group-search"
            name="q"
            type="search"
            defaultValue={query}
            placeholder={t("searchPlaceholder")}
            className="min-w-0 flex-1 border border-slate-300 bg-white px-3 py-2 text-slate-900"
          />
          <button
            type="submit"
            className="border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100"
          >
            {t("search")}
          </button>
        </form>
        {groups.length === 0 ? (
          <p className="mt-8 leading-relaxed">{query ? t("noResults") : t("empty")}</p>
        ) : (
          <ul className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
            {groups.map((group) => {
              const links = [
                ["telegram", displayGroupLink(group.telegram_url, "telegram")],
                ["whatsapp", displayGroupLink(group.whatsapp_url, "whatsapp")],
                ["discord", displayGroupLink(group.discord_url, "discord")],
              ] as const;
              const place = group.country
                ? group.city
                  ? `${group.city}, ${group.country}`
                  : group.country
                : t("worldwide");
              return (
                <li
                  key={group.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold text-slate-900">
                      <Link
                        href={{ pathname: "/groups/[id]", params: { id: group.id } }}
                        className="underline-offset-4 hover:underline"
                      >
                        {group.name}
                      </Link>
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      {place}
                      {" · "}
                      {t("members", { count: group.member_count })}
                    </p>
                    {group.description ? (
                      <p className="mt-2 max-w-2xl leading-relaxed">{group.description}</p>
                    ) : null}
                    {group.interests.length > 0 ? (
                      <ul className="mt-2 flex flex-wrap gap-2">
                        {group.interests.map((interest) => (
                          <li
                            key={interest}
                            className="border border-slate-300 px-2 py-1 text-sm text-slate-700"
                          >
                            {interest}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
                      {links.map(([key, href]) =>
                        href ? (
                          <li key={key}>
                            <a
                              href={href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm underline underline-offset-4"
                            >
                              {t(key)}
                            </a>
                          </li>
                        ) : null,
                      )}
                    </ul>
                  </div>
                  {user ? (
                    <form action={joined.has(group.id) ? leaveGroup : joinGroup} className="shrink-0">
                      <input type="hidden" name="groupId" value={group.id} />
                      <button
                        type="submit"
                        className="border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100"
                      >
                        {joined.has(group.id) ? t("leave") : t("join")}
                      </button>
                    </form>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
        {pageCount > 1 ? (
          <nav className="mt-6 flex items-center gap-4 text-sm" aria-label={t("pages")}>
            {page > 1 ? (
              <Link href={groupListHref(query, page - 1)} className="underline underline-offset-4">
                {t("previous")}
              </Link>
            ) : (
              <span className="text-slate-400">{t("previous")}</span>
            )}
            <span>{t("pageStatus", { page, pages: pageCount })}</span>
            {page < pageCount ? (
              <Link href={groupListHref(query, page + 1)} className="underline underline-offset-4">
                {t("next")}
              </Link>
            ) : (
              <span className="text-slate-400">{t("next")}</span>
            )}
          </nav>
        ) : null}
        </Container>
      </Section>
      <Section pad="homeA" tone="subtle">
        <Container size="lg" paddingX="none" align="start">
          <p className="max-w-2xl text-lg leading-relaxed text-slate-900">{t("createPrompt")}</p>
          <Link
            href={user ? "/groups/new" : "/login"}
            className="mt-6 inline-block bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            {t("create")}
          </Link>
        </Container>
      </Section>
    </>
  );
}
