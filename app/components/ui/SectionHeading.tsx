import { cn } from "@/app/lib/cn";
import Eyebrow from "./Eyebrow";

type Align = "left" | "center";

export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
  titleAs = "h2",
  onDark = false,
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: Align;
  titleAs?: "h1" | "h2" | "h3";
  onDark?: boolean;
  className?: string;
}) {
  const TitleTag = titleAs;

  return (
    <div className={cn(align === "center" && "text-center", className)}>
      {eyebrow ? (
        <Eyebrow tone={onDark ? "inverse" : "section"}>{eyebrow}</Eyebrow>
      ) : null}

      <TitleTag
        className={cn(
          "text-h2 font-bold mb-4",
          onDark ? "text-white" : "text-slate-900",
        )}
      >
        {title}
      </TitleTag>

      {subtitle ? (
        <p
          className={cn(
            "text-base sm:text-lg leading-relaxed max-w-2xl",
            onDark ? "text-slate-300" : "text-slate-600",
            align === "center" && "mx-auto",
          )}
        >
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
