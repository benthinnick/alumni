"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { signIn } from "@/app/lib/auth/actions";
import { initialFormState, type FormError } from "@/app/lib/auth/types";

const fieldClass =
  "mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-slate-900";

function loginMessage(error: FormError, t: (key: string) => string, config: string) {
  if (!error) return null;
  if (error === "config") return config;
  if (error === "required" || error === "invalid") return t(error);
  return t("invalid");
}

export default function LoginForm() {
  const t = useTranslations("auth.login");
  const config = useTranslations("auth")("notConfigured");
  const [state, action, pending] = useActionState(signIn, initialFormState);
  const message = loginMessage(state.error, t, config);

  return (
    <form action={action} className="mt-8 grid max-w-md gap-4">
      <label className="text-sm font-semibold text-slate-900">
        {t("email")}
        <input
          name="email"
          type="email"
          autoComplete="email"
          className={fieldClass}
        />
      </label>
      <label className="text-sm font-semibold text-slate-900">
        {t("password")}
        <input
          name="password"
          type="password"
          autoComplete="current-password"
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
        {t("needAccount")}{" "}
        <Link href="/signup" className="underline underline-offset-4">
          {t("signUp")}
        </Link>
      </p>
    </form>
  );
}
