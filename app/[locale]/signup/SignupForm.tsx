"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { signUp } from "@/app/lib/auth/actions";
import { initialFormState, type FormError } from "@/app/lib/auth/types";

const fieldClass =
  "mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-slate-900";

const classes = ["a", "b", "c", "d", "e"] as const;

function signupMessage(
  error: FormError,
  t: (key: string) => string,
  config: string,
) {
  if (!error) return null;
  if (error === "config") return config;
  if (
    error === "required" ||
    error === "invalid" ||
    error === "passwordShort" ||
    error === "failed" ||
    error === "confirmEmail"
  ) {
    return t(error);
  }
  return t("failed");
}

export default function SignupForm() {
  const t = useTranslations("auth.signup");
  const config = useTranslations("auth")("notConfigured");
  const [state, action, pending] = useActionState(signUp, initialFormState);
  const message = signupMessage(state.error, t, config);
  const currentYear = new Date().getFullYear();

  return (
    <form action={action} className="mt-8 grid max-w-md gap-4">
      <label className="text-sm font-semibold text-slate-900">
        {t("firstName")}
        <input name="firstName" type="text" autoComplete="given-name" maxLength={80} required className={fieldClass} />
      </label>
      <label className="text-sm font-semibold text-slate-900">
        {t("surname")}
        <input name="surname" type="text" autoComplete="family-name" maxLength={80} required className={fieldClass} />
      </label>
      <label className="text-sm font-semibold text-slate-900">
        {t("nickname")}
        <input name="nickname" type="text" autoComplete="nickname" maxLength={80} className={fieldClass} />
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
          className={fieldClass}
        />
      </label>
      <label className="text-sm font-semibold text-slate-900">
        {t("class")}
        <select name="class" required defaultValue="" className={fieldClass}>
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
        <input name="occupation" type="text" autoComplete="organization-title" maxLength={120} required className={fieldClass} />
      </label>
      <label className="text-sm font-semibold text-slate-900">
        {t("education")}
        <input name="education" type="text" maxLength={200} required className={fieldClass} />
      </label>
      <label className="text-sm font-semibold text-slate-900">
        {t("email")}
        <input name="email" type="email" autoComplete="email" required className={fieldClass} />
      </label>
      <label className="text-sm font-semibold text-slate-900">
        {t("password")}
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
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
        {t("submit")}
      </button>
      <p className="text-sm text-slate-700">
        {t("haveAccount")}{" "}
        <Link href="/login" className="underline underline-offset-4">
          {t("signIn")}
        </Link>
      </p>
    </form>
  );
}
