import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import BenefitsSection from "../components/sections/BenefitsSection";
import EventsSection from "../components/sections/EventsSection";
import FeaturedStory from "../components/sections/FeaturedStory";
import GroupsSection from "../components/sections/GroupsSection";
import Hero from "../components/sections/Hero";
import InstagramSection from "../components/sections/InstagramSection";
import StayConnected from "../components/sections/StayConnected";
import StoriesSection from "../components/sections/StoriesSection";
import { routing } from "@/i18n/routing";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <>
      <Hero />
      <FeaturedStory />
      <EventsSection />
      <BenefitsSection />
      <GroupsSection />
      <StoriesSection />
      <InstagramSection />
      <StayConnected />
    </>
  );
}
