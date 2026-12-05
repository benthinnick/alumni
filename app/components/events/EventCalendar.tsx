"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { PublicEvent } from "@/app/lib/supabase/public";

const firstYear = 2026;
const firstMonth = 0;
const span = 3;

function language(locale: string) {
  return locale === "kz" ? "kk" : locale;
}

function openingMonth() {
  const now = new Date();
  if (now.getFullYear() < firstYear) return { year: firstYear, month: firstMonth };
  return { year: now.getFullYear(), month: Math.floor(now.getMonth() / span) * span };
}

function beforeStart(year: number, month: number) {
  return year < firstYear || (year === firstYear && month < firstMonth);
}

export default function EventCalendar({ events }: { events: PublicEvent[] }) {
  const t = useTranslations("eventsPage");
  const locale = useLocale();
  const lang = language(locale);
  const [{ year, month }, setCursor] = useState(openingMonth);
  const [selected, setSelected] = useState<string | null>(null);

  const months = Array.from({ length: span }, (_, index) => {
    const date = new Date(year, month + index, 1);
    return { year: date.getFullYear(), month: date.getMonth() };
  });
  const atStart = year === firstYear && month === firstMonth;
  const monthFormat = new Intl.DateTimeFormat(lang, { month: "long" });
  const timeFormat = new Intl.DateTimeFormat(lang, { timeStyle: "short" });
  const selectedEvent = events.find((event) => event.id === selected) ?? null;

  function move(delta: number) {
    setSelected(null);
    setCursor((current) => {
      const next = new Date(current.year, current.month + delta, 1);
      if (beforeStart(next.getFullYear(), next.getMonth())) return current;
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  }

  return (
    <div className="mt-8">
      <div className="flex items-end justify-between gap-4">
        <p className="text-sm font-semibold tracking-wide text-slate-500">{year}</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => move(-span)}
            disabled={atStart}
            className="border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {t("previous")}
          </button>
          <button
            type="button"
            onClick={() => move(span)}
            className="border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100"
          >
            {t("next")}
          </button>
        </div>
      </div>

      <div className="mt-4 border border-slate-200 bg-white">
        {months.map((item) => {
          const monthEvents = events.filter((event) => {
            const date = new Date(event.starts_at);
            return date.getFullYear() === item.year && date.getMonth() === item.month;
          });
          const lineCount = 4;
          const scrolling = monthEvents.length > lineCount;
          const rowCount = Math.max(lineCount, monthEvents.length);
          return (
            <section
              key={`${item.year}-${item.month}`}
              className="grid border-b border-slate-200 last:border-b-0 sm:grid-cols-[9rem_1fr]"
            >
              <h2 className="flex items-center px-4 py-3 text-lg font-bold capitalize text-slate-900">
                {monthFormat.format(new Date(item.year, item.month, 1))}
              </h2>
              <ul className={`flex border-t border-slate-200 sm:border-t-0 ${scrolling ? "overflow-x-auto" : ""}`}>
                {Array.from({ length: rowCount }, (_, index) => {
                  const event = monthEvents[index];
                  const width = scrolling ? "w-1/4 shrink-0" : "min-w-0 flex-1";
                  if (!event) {
                    return (
                      <li
                        key={`line-${item.year}-${item.month}-${index}`}
                        className={`h-16 border-l border-slate-200 bg-slate-100 ${width}`}
                      />
                    );
                  }
                  const active = selected === event.id;
                  const date = new Date(event.starts_at);
                  return (
                    <li key={event.id} className={`h-16 border-l border-slate-200 bg-white ${width}`}>
                      <button
                        type="button"
                        onClick={() => setSelected(event.id)}
                        className={`flex h-full w-full flex-col justify-center px-3 text-left ${
                          active ? "bg-slate-900 text-white" : "text-slate-900"
                        }`}
                      >
                        <span className="truncate text-sm font-semibold leading-tight">
                          <span className="mr-2 text-base font-bold">{date.getDate()}</span>
                          {event.title}
                        </span>
                        <span className={`mt-1 truncate text-xs ${active ? "text-white/80" : "text-slate-500"}`}>
                          {timeFormat.format(date)}
                          {event.location ? ` · ${event.location}` : ""}
                          {event.city ? ` · ${event.city}` : ""}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      {selectedEvent && (selectedEvent.address || selectedEvent.description) ? (
        <div className="mt-6 max-w-2xl">
          {selectedEvent.address ? (
            <p className="leading-relaxed">{selectedEvent.address}</p>
          ) : null}
          {selectedEvent.description ? (
            <p className={selectedEvent.address ? "mt-2 leading-relaxed" : "leading-relaxed"}>
              {selectedEvent.description}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
