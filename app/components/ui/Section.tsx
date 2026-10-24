import { cn } from "@/app/lib/cn";

type SectionTone = "default" | "subtle" | "muted" | "contrast";
type SectionPad = "none" | "md" | "lg" | "homeA" | "homeB";

const TONE_CLASS: Record<SectionTone, string> = {
  default: "bg-white text-slate-700",
  subtle: "bg-slate-50 text-slate-700",
  muted: "bg-slate-200 text-slate-700",
  contrast: "bg-slate-900 text-white/80",
};

const SECTION_PY = "py-12";

const PAD_CLASS: Record<SectionPad, string> = {
  none: "",
  md: SECTION_PY,
  lg: SECTION_PY,
  homeA: `px-[6vw] ${SECTION_PY}`,
  homeB: `px-[6vw] ${SECTION_PY}`,
};

export default function Section({
  id,
  tone = "default",
  pad = "lg",
  scrollMargin = false,
  className,
  children,
}: {
  id?: string;
  tone?: SectionTone;
  pad?: SectionPad;
  scrollMargin?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn(
        scrollMargin && "scroll-mt-24",
        PAD_CLASS[pad],
        TONE_CLASS[tone],
        className,
      )}
    >
      {children}
    </section>
  );
}
