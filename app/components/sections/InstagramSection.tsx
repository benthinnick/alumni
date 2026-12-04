import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { listInstagramPosts } from "@/app/lib/instagram/feed";
import Container from "../ui/Container";
import Section from "../ui/Section";
import SectionHeading from "../ui/SectionHeading";

function altText(caption: string | null, fallback: string) {
  if (!caption) return fallback;
  return caption.length > 180 ? `${caption.slice(0, 177)}...` : caption;
}

export default async function InstagramSection() {
  const t = await getTranslations("home.instagram");
  const { posts, profileUrl } = await listInstagramPosts();

  return (
    <Section id="instagram" tone="default" pad="homeA" scrollMargin>
      <Container size="lg" paddingX="none" align="start">
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")} />
        {posts.length === 0 ? (
          <p className="mt-8 leading-relaxed">{t("empty")}</p>
        ) : (
          <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">
            {posts.map((post) => (
              <li key={post.id}>
                <a
                  href={post.permalink}
                  className="relative block aspect-square overflow-hidden border border-slate-200"
                >
                  <Image
                    src={post.imageUrl}
                    alt={altText(post.caption, t("imageAlt"))}
                    fill
                    sizes="(max-width: 768px) 50vw, 33vw"
                    className="object-cover"
                  />
                </a>
              </li>
            ))}
          </ul>
        )}
        {profileUrl ? (
          <a
            href={profileUrl}
            className="mt-6 inline-block underline underline-offset-4"
          >
            {t("view")}
          </a>
        ) : null}
      </Container>
    </Section>
  );
}
