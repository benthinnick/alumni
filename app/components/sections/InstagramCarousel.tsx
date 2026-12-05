"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import type { InstagramPost } from "@/app/lib/instagram/feed";

function altText(caption: string | null, fallback: string) {
  if (!caption) return fallback;
  return caption.length > 180 ? `${caption.slice(0, 177)}...` : caption;
}

export default function InstagramCarousel({ posts }: { posts: InstagramPost[] }) {
  const t = useTranslations("home.instagram");
  const [index, setIndex] = useState(0);
  const count = posts.length;
  const post = posts[index] ?? posts[0];
  if (!post) return null;

  function show(next: number) {
    setIndex((next + count) % count);
  }

  return (
    <div className="mt-8 max-w-md">
      <div className="relative">
        <a
          href={post.permalink}
          className="relative block aspect-square overflow-hidden border border-slate-200 bg-slate-100"
        >
          <Image
            src={post.imageUrl}
            alt={altText(post.caption, t("imageAlt"))}
            fill
            sizes="(max-width: 768px) 100vw, 28rem"
            className="object-cover"
          />
        </a>
        <button
          type="button"
          onClick={() => show(index - 1)}
          aria-label={t("previous")}
          disabled={count < 2}
          className="absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-slate-300 bg-white text-xl leading-none text-slate-900 hover:bg-slate-100 disabled:opacity-40"
        >
          ‹
        </button>
        <button
          type="button"
          onClick={() => show(index + 1)}
          aria-label={t("next")}
          disabled={count < 2}
          className="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-slate-300 bg-white text-xl leading-none text-slate-900 hover:bg-slate-100 disabled:opacity-40"
        >
          ›
        </button>
      </div>
      {post.caption ? (
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">{post.caption}</p>
      ) : null}
      <div className="mt-4 flex justify-center gap-2">
        {posts.map((item, dot) => (
          <button
            key={item.id}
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
