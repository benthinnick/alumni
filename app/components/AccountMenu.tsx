"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { signOut } from "@/app/lib/auth/actions";

const itemClass = "block w-full px-4 py-2 text-left text-sm text-slate-900 hover:bg-slate-100";

export default function AccountMenu({ label }: { label: string }) {
  const t = useTranslations("nav");
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
        className="max-w-24 shrink truncate text-sm text-current underline-offset-4 hover:underline sm:max-w-none"
      >
        {label}
      </button>
      {open ? (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 z-50 mt-2 min-w-48 border border-slate-200 bg-white py-1 shadow-sm"
        >
          <Link
            href="/account"
            role="menuitem"
            className={itemClass}
            onClick={() => setOpen(false)}
          >
            {t("cabinet")}
          </Link>
          <form action={signOut}>
            <button type="submit" role="menuitem" className={itemClass}>
              {t("signOut")}
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
