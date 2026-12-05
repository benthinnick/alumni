import { getTranslations } from "next-intl/server";
import { instagramEmbedUrls, instagramViewUrl } from "@/app/lib/instagram/embeds";
import { listInstagramEmbeds } from "@/app/lib/supabase/public";
import Container from "../ui/Container";
import Section from "../ui/Section";
import SectionHeading from "../ui/SectionHeading";
import InstagramEmbedCarousel from "./InstagramEmbedCarousel";

export default async function StoriesSection() {
  const t = await getTranslations("home.stories");
  const instagram = await getTranslations("home.instagram");
  const posts = instagramEmbedUrls((await listInstagramEmbeds()).map((item) => item.permalink));
  const profileUrl = posts[0] ? instagramViewUrl(posts[0]) : null;

  return (
    <Section id="stories" tone="subtle" pad="homeA" scrollMargin>
      <Container size="lg" paddingX="none" align="start">
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")} subtitle={t("intro")} />
        {posts.length === 0 ? (
          <p className="mt-8 leading-relaxed">{instagram("empty")}</p>
        ) : (
          <InstagramEmbedCarousel posts={posts} />
        )}
        {profileUrl ? (
          <a href={profileUrl} className="mt-6 inline-block underline underline-offset-4">
            {instagram("view")}
          </a>
        ) : null}
      </Container>
    </Section>
  );
}
