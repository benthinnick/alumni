"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { createEvent, createUser } from "@/app/lib/auth/actions";
import { initialFormState, type FormError } from "@/app/lib/auth/types";

const fieldClass =
  "mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-slate-900";

function statusMessage(
  error: FormError,
  ok: boolean,
  success: string,
  t: (key: string) => string,
  config: string,
) {
  if (ok) return success;
  if (!error) return null;
  if (error === "config") return config;
  if (
    error === "required" ||
    error === "passwordShort" ||
    error === "failed" ||
    error === "forbidden"
  ) {
    return t(error);
  }
  return t("failed");
}

export default function AccountForms() {
  const t = useTranslations("auth.account");
  const config = useTranslations("auth")("notConfigured");
  const [userState, userAction, userPending] = useActionState(
    createUser,
    initialFormState,
  );
  const [eventState, eventAction, eventPending] = useActionState(
    createEvent,
    initialFormState,
  );
  const userMessage = statusMessage(
    userState.error,
    userState.ok,
    t("userCreated"),
    t,
    config,
  );
  const eventMessage = statusMessage(
    eventState.error,
    eventState.ok,
    t("eventCreated"),
    t,
    config,
  );

  return (
    <div className="mt-10 grid gap-12">
      <form action={userAction} className="grid max-w-md gap-4">
        <h2 className="text-xl font-bold text-slate-900">{t("addUser")}</h2>
        <label className="text-sm font-semibold text-slate-900">
          {t("email")}
          <input name="email" type="email" autoComplete="off" className={fieldClass} />
        </label>
        <label className="text-sm font-semibold text-slate-900">
          {t("password")}
          <input
            name="password"
            type="password"
            autoComplete="new-password"
            className={fieldClass}
          />
        </label>
        {userMessage ? (
          <p className="text-sm text-slate-700" role="status">
            {userMessage}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={userPending}
          className="justify-self-start bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
        >
          {t("createUser")}
        </button>
      </form>

      <form action={eventAction} className="grid max-w-md gap-4">
        <h2 className="text-xl font-bold text-slate-900">{t("addEvent")}</h2>
        <label className="text-sm font-semibold text-slate-900">
          {t("titleLabel")}
          <input name="title" type="text" className={fieldClass} />
        </label>
        <label className="text-sm font-semibold text-slate-900">
          {t("when")}
          <input name="startsAt" type="datetime-local" className={fieldClass} />
        </label>
        <label className="text-sm font-semibold text-slate-900">
          {t("location")}
          <input name="location" type="text" className={fieldClass} />
        </label>
        <label className="text-sm font-semibold text-slate-900">
          {t("city")}
          <input name="city" type="text" required className={fieldClass} />
        </label>
        <label className="text-sm font-semibold text-slate-900">
          {t("address")}
          <input name="address" type="text" required className={fieldClass} />
        </label>
        <label className="text-sm font-semibold text-slate-900">
          {t("description")}
          <textarea name="description" rows={4} className={fieldClass} />
        </label>
        {eventMessage ? (
          <p className="text-sm text-slate-700" role="status">
            {eventMessage}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={eventPending}
          className="justify-self-start bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
        >
          {t("createEvent")}
        </button>
      </form>
    </div>
  );
}
