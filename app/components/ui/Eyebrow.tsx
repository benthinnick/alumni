import { cn } from "@/app/lib/cn";

type EyebrowTone = "section" | "inverse";
type EyebrowSpacing = "default" | "relaxed";

export default function Eyebrow({
  children,
  className,
  tone = "section",
  spacing = "default",
}: {
  children: React.ReactNode;
  className?: string;
  tone?: EyebrowTone;
  spacing?: EyebrowSpacing;
}) {
  return (
    <span
      className={cn(
        "block text-xs font-extrabold uppercase tracking-[2px]",
        spacing === "default" && "mb-3",
        spacing === "relaxed" && "mb-4",
        tone === "section" ? "text-slate-500" : "text-slate-300",
        className,
      )}
    >
      {children}
    </span>
  );
}
