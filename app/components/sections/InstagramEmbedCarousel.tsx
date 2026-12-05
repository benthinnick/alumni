"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { instagramFrameUrl } from "@/app/lib/instagram/embeds";

export default function InstagramEmbedCarousel({ posts }: { posts: string[] }) {
  const t = useTranslations("home.instagram");
  const [index, setIndex] = useState(0);
  const count = posts.length;
  const permalink = posts[index] ?? posts[0];
  if (!permalink) return null;

  function show(next: number) {
    setIndex((next + count) % count);
  }

  return (
    <div className="mt-8 max-w-xl">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => show(index - 1)}
          aria-label={t("previous")}
          disabled={count < 2}
          className="flex h-10 w-10 shrink-0 items-center justify-center border border-slate-300 bg-white text-xl leading-none text-slate-900 hover:bg-slate-100 disabled:opacity-40"
        >
          ‹
        </button>
        <EmbedFrame permalink={permalink} label={t("view")} />
        <button
          type="button"
          onClick={() => show(index + 1)}
          aria-label={t("next")}
          disabled={count < 2}
          className="flex h-10 w-10 shrink-0 items-center justify-center border border-slate-300 bg-white text-xl leading-none text-slate-900 hover:bg-slate-100 disabled:opacity-40"
        >
          ›
        </button>
      </div>
      <div className="mt-4 flex justify-center gap-2">
        {posts.map((item, dot) => (
          <button
            key={item}
            type="button"
            aria-label={t("goTo", { number: dot + 1 })}
            aria-current={dot === index ? "true" : undefined}
            onClick={() => setIndex(dot)}
            className={`h-2.5 w-2.5 rounded-full ${
              dot === index ? "bg-slate-900" : "bg-slate-300 hover:bg-slate-400"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function EmbedFrame({ permalink, label }: { permalink: string; label: string }) {
  const src = instagramFrameUrl(permalink);
  const [height, setHeight] = useState(720);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.origin !== "https://www.instagram.com") return;
      if (typeof event.data !== "string") return;
      try {
        const message = JSON.parse(event.data) as { type?: string; details?: { height?: number } };
        const next = message.details?.height;
        if (message.type === "MEASURE" && typeof next === "number" && next > 0) {
          setHeight(next);
        }
      } catch {
        // Instagram also posts unrelated messages.
      }
    }

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [permalink]);

  if (!src) return null;

  return (
    <div className="min-w-0 flex-1">
      <iframe
        key={permalink}
        src={src}
        title={label}
        height={height}
        className="w-full border-0"
        loading="lazy"
      />
    </div>
  );
}
