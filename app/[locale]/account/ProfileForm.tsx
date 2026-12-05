"use client";

import { useActionState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { updateProfile } from "@/app/lib/auth/actions";
import { initialFormState, type FormError } from "@/app/lib/auth/types";

const fieldClass =
  "mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-slate-900";

const classes = ["a", "b", "c", "d", "e"] as const;

function profileMessage(
  error: FormError,
  t: (key: string) => string,
  config: string,
) {
  if (!error) return null;
  if (error === "config") return config;
  if (error === "required" || error === "invalid" || error === "failed" || error === "forbidden") {
    return t(error);
  }
  return t("failed");
}

export default function ProfileForm({
  email,
  firstName,
  surname,
  nickname,
  graduationYear,
  classLetter,
  occupation,
  education,
}: {
  email: string;
  firstName: string;
  surname: string;
  nickname: string;
  graduationYear: string;
  classLetter: string;
  occupation: string;
  education: string;
}) {
  const t = useTranslations("auth.account");
  const config = useTranslations("auth")("notConfigured");
  const router = useRouter();
  const [state, action, pending] = useActionState(updateProfile, initialFormState);
  const message = state.ok ? t("saved") : profileMessage(state.error, t, config);

  useEffect(() => {
    if (state.ok) router.refresh();
  }, [state.ok, router]);
  const currentYear = new Date().getFullYear();

  return (
    <form action={action} className="mt-4 grid max-w-md gap-4">
      <p className="text-sm text-slate-700">
        <span className="font-semibold text-slate-900">{t("email")}</span>
        <span className="mt-1 block">{email}</span>
      </p>
      <label className="text-sm font-semibold text-slate-900">
        {t("firstName")}
        <input
          name="firstName"
          type="text"
          autoComplete="given-name"
          maxLength={80}
          required
          defaultValue={firstName}
          className={fieldClass}
        />
      </label>
      <label className="text-sm font-semibold text-slate-900">
        {t("surname")}
        <input
          name="surname"
          type="text"
          autoComplete="family-name"
          maxLength={80}
          required
          defaultValue={surname}
          className={fieldClass}
        />
      </label>
      <label className="text-sm font-semibold text-slate-900">
        {t("nickname")}
        <input
          name="nickname"
          type="text"
          autoComplete="nickname"
          maxLength={80}
          defaultValue={nickname}
          className={fieldClass}
        />
      </label>
      <label className="text-sm font-semibold text-slate-900">
        {t("graduationYear")}
        <input
          name="graduationYear"
          type="number"
          inputMode="numeric"
          min={1950}
          max={currentYear}
          required
          defaultValue={graduationYear}
          className={fieldClass}
        />
      </label>
      <label className="text-sm font-semibold text-slate-900">
        {t("class")}
        <select name="class" required defaultValue={classLetter} className={fieldClass}>
          <option value="" disabled>
            {t("classPlaceholder")}
          </option>
          {classes.map((letter) => (
            <option key={letter} value={letter}>
              {letter.toUpperCase()}
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm font-semibold text-slate-900">
        {t("occupation")}
        <input
          name="occupation"
          type="text"
          autoComplete="organization-title"
          maxLength={120}
          required
          defaultValue={occupation}
          className={fieldClass}
        />
      </label>
      <label className="text-sm font-semibold text-slate-900">
        {t("education")}
        <input
          name="education"
          type="text"
          maxLength={200}
          required
          defaultValue={education}
          className={fieldClass}
        />
      </label>
      {message ? (
        <p className="text-sm text-slate-700" role="alert">
          {message}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="justify-self-start bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
      >
        {t("save")}
      </button>
    </form>
  );
}
