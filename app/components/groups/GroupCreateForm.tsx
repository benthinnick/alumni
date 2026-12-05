"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { createGroup } from "@/app/lib/auth/actions";
import { initialFormState, type FormError } from "@/app/lib/auth/types";

const fieldClass =
  "mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-slate-900";

function message(
  error: FormError,
  ok: boolean,
  t: (key: string) => string,
) {
  if (ok) return t("created");
  if (error === "required" || error === "invalid" || error === "failed" || error === "forbidden") {
    return t(error);
  }
  if (error === "config") return t("failed");
  return null;
}

export default function GroupCreateForm() {
  const t = useTranslations("groupsPage");
  const [state, action, pending] = useActionState(createGroup, initialFormState);
  const status = message(state.error, state.ok, t);

  return (
    <form action={action} className="mt-8 grid max-w-md gap-4">
      <label className="text-sm font-semibold text-slate-900">
        {t("name")}
        <input name="name" type="text" required className={fieldClass} />
      </label>
      <label className="text-sm font-semibold text-slate-900">
        {t("city")}
        <input name="city" type="text" className={fieldClass} />
      </label>
      <label className="text-sm font-semibold text-slate-900">
        {t("country")}
        <input name="country" type="text" className={fieldClass} />
      </label>
      <label className="text-sm font-semibold text-slate-900">
        {t("description")}
        <textarea name="description" rows={3} className={fieldClass} />
      </label>
      <label className="text-sm font-semibold text-slate-900">
        {t("interests")}
        <input name="interests" type="text" className={fieldClass} />
        <span className="mt-1 block font-normal text-slate-500">{t("interestsHint")}</span>
      </label>
      <label className="text-sm font-semibold text-slate-900">
        {t("telegram")}
        <input name="telegram" type="url" className={fieldClass} />
      </label>
      <label className="text-sm font-semibold text-slate-900">
        {t("whatsapp")}
        <input name="whatsapp" type="url" className={fieldClass} />
      </label>
      <label className="text-sm font-semibold text-slate-900">
        {t("discord")}
        <input name="discord" type="url" className={fieldClass} />
      </label>
      {status ? (
        <p className="text-sm text-slate-700" role="status">
          {status}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="justify-self-start bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
      >
        {t("submit")}
      </button>
    </form>
  );
}
