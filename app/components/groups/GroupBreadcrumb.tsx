import { Link } from "@/i18n/navigation";

export default function GroupBreadcrumb({
  label,
  groups,
  current,
}: {
  label: string;
  groups: string;
  current: string;
}) {
  return (
    <nav aria-label={label} className="mb-4">
      <ol className="flex flex-wrap items-center gap-2 text-sm">
        <li>
          <Link
            href="/groups"
            className="text-slate-600 underline underline-offset-4 hover:text-slate-900"
          >
            {groups}
          </Link>
        </li>
        <li aria-hidden className="text-slate-400">
          /
        </li>
        <li className="text-slate-900" aria-current="page">
          {current}
        </li>
      </ol>
    </nav>
  );
}
