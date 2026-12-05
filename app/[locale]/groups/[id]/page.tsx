import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import GroupBreadcrumb from "../../../components/groups/GroupBreadcrumb";
import Container from "../../../components/ui/Container";
import Section from "../../../components/ui/Section";
import { joinGroup, leaveGroup } from "@/app/lib/auth/actions";
import { displayGroupLink } from "@/app/lib/groups";
import { getSessionUser, listMyGroupIds } from "@/app/lib/supabase/server";
import { getGroup, listGroupInterests, listGroupRoster } from "@/app/lib/supabase/public";
import { routing } from "@/i18n/routing";

function personName(surname: string | null, firstName: string | null, empty: string) {
  const name = [surname, firstName].filter(Boolean).join(" ");
  return name || empty;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const group = await getGroup(id);
  return { title: group?.name ?? "" };
}

export default async function GroupPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const group = await getGroup(id);
  if (!group) notFound();

  const t = await getTranslations("groupsPage");
  const [interests, roster, mine, user] = await Promise.all([
    listGroupInterests(id),
    listGroupRoster(id),
    listMyGroupIds(),
    getSessionUser(),
  ]);
  const leader = roster.find((member) => member.is_leader) ?? null;
  const joined = mine.includes(id);
  const place = group.country
    ? group.city
      ? `${group.city}, ${group.country}`
      : group.country
    : t("worldwide");
  const links = [
    ["telegram", displayGroupLink(group.telegram_url, "telegram")],
    ["whatsapp", displayGroupLink(group.whatsapp_url, "whatsapp")],
    ["discord", displayGroupLink(group.discord_url, "discord")],
  ] as const;

  return (
    <Section pad="homeA">
      <Container size="lg" paddingX="none" align="start">
        <GroupBreadcrumb label={t("breadcrumb")} groups={t("title")} current={group.name} />
        <h1 className="text-h2 font-bold text-slate-900">{group.name}</h1>
        <p className="mt-2 text-slate-500">{place}</p>
        {leader ? (
          <p className="mt-4 text-sm font-semibold text-slate-900">
            {t("leader")}{" "}
            <span className="font-normal">
              {personName(leader.surname, leader.first_name, t("unnamed"))}
            </span>
          </p>
        ) : null}
        {group.description ? (
          <p className="mt-4 max-w-2xl leading-relaxed">{group.description}</p>
        ) : null}
        {interests.length > 0 ? (
          <ul className="mt-4 flex flex-wrap gap-2">
            {interests.map((interest) => (
              <li key={interest} className="border border-slate-300 px-2 py-1 text-sm text-slate-700">
                {interest}
              </li>
            ))}
          </ul>
        ) : null}
        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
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
          <form action={joined ? leaveGroup : joinGroup} className="mt-6">
            <input type="hidden" name="groupId" value={group.id} />
            <button
              type="submit"
              className="border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100"
            >
              {joined ? t("leave") : t("join")}
            </button>
          </form>
        ) : null}
        <h2 className="mt-10 text-xl font-bold text-slate-900">{t("people")}</h2>
        {roster.length === 0 ? (
          <p className="mt-4 leading-relaxed">{t("noPeople")}</p>
        ) : (
          <ul className="mt-4 grid max-w-md gap-2">
            {roster.map((member) => (
              <li key={member.user_id} className="flex items-baseline justify-between gap-3">
                <span>{personName(member.surname, member.first_name, t("unnamed"))}</span>
                {member.is_leader ? (
                  <span className="text-sm text-slate-500">{t("leader")}</span>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </Container>
    </Section>
  );
}
