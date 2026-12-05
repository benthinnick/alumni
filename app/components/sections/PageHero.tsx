import Container from "../ui/Container";
import Section from "../ui/Section";
import SectionHeading from "../ui/SectionHeading";

export function HeroImages({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <img
        src="/images/hero-navy.svg"
        alt=""
        width={1200}
        height={640}
        className="h-24 w-full sm:h-32"
      />
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      <img
        src="/images/hero-navy.svg"
        alt=""
        width={1200}
        height={640}
        className="col-span-2 h-48 w-full sm:h-64"
      />
      <img
        src="/images/hero-sand.svg"
        alt=""
        width={640}
        height={400}
        className="h-28 w-full sm:h-36"
      />
      <img
        src="/images/hero-olive.svg"
        alt=""
        width={640}
        height={400}
        className="h-28 w-full sm:h-36"
      />
    </div>
  );
}

export default function PageHero({
  id,
  eyebrow,
  title,
  intro,
  compact = false,
  children,
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  intro?: string;
  compact?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <Section
      id={id}
      tone="contrast"
      pad="none"
      scrollMargin
      className="-mt-24 px-[6vw] pt-32 pb-12"
    >
      <Container
        size="lg"
        paddingX="none"
        align="start"
        className="grid items-center gap-10 lg:grid-cols-2"
      >
        <div>
          <SectionHeading
            eyebrow={eyebrow}
            title={title}
            subtitle={intro}
            titleAs="h1"
            onDark
          />
          {children}
        </div>
        <HeroImages compact={compact} />
      </Container>
    </Section>
  );
}
