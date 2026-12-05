import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import GroupCreateForm from "../../components/groups/GroupCreateForm";
import Container from "../../components/ui/Container";
import Section from "../../components/ui/Section";
import { joinGroup, leaveGroup } from "@/app/lib/auth/actions";
import { displayGroupLink } from "@/app/lib/groups";
import { getSessionUser, listMyGroupIds } from "@/app/lib/supabase/server";
import { listGroups } from "@/app/lib/supabase/public";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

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
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("groupsPage");
  const [groups, mine, user] = await Promise.all([
    listGroups(),
    listMyGroupIds(),
    getSessionUser(),
  ]);
  const joined = new Set(mine);

  return (
    <Section pad="homeA">
      <Container size="lg" paddingX="none" align="start">
        <h1 className="text-h2 font-bold text-slate-900">{t("title")}</h1>
        <p className="mt-4 max-w-2xl leading-relaxed">{t("intro")}</p>
        {user ? (
          <GroupCreateForm />
        ) : (
          <p className="mt-6">
            <Link href="/login" className="underline underline-offset-4">
              {t("signInLink")}
            </Link>{" "}
            {t("signIn")}
          </p>
        )}
        {groups.length === 0 ? (
          <p className="mt-8 leading-relaxed">{t("empty")}</p>
        ) : (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {groups.map((group) => {
              const links = [
                ["telegram", displayGroupLink(group.telegram_url, "telegram")],
                ["whatsapp", displayGroupLink(group.whatsapp_url, "whatsapp")],
                ["discord", displayGroupLink(group.discord_url, "discord")],
              ] as const;
              return (
                <li key={group.id} className="border border-slate-200 bg-white p-4">
                  <h2 className="text-lg font-semibold text-slate-900">{group.name}</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {group.city}, {group.country}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">
                    {t("members", { count: group.member_count })}
                  </p>
                  {group.description ? (
                    <p className="mt-3 leading-relaxed">{group.description}</p>
                  ) : null}
                  <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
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
                  {user ? (
                    <form action={joined.has(group.id) ? leaveGroup : joinGroup} className="mt-4">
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
      </Container>
    </Section>
  );
}
