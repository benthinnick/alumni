import { cn } from "@/app/lib/cn";

type ContainerSize = "sm" | "md" | "lg" | "fluid";
type ContainerPaddingX = "default" | "compact" | "none";
type ContainerAlign = "center" | "start";

const SIZE_CLASS: Record<ContainerSize, string> = {
  sm: "max-w-6xl",
  md: "max-w-7xl",
  lg: "max-w-screen-2xl",
  fluid: "max-w-none w-full",
};

const PADDING_X_CLASS: Record<ContainerPaddingX, string> = {
  default: "px-4 sm:px-6",
  compact: "px-4 sm:px-[6vw]",
  none: "px-0",
};

const ALIGN_CLASS: Record<ContainerAlign, string> = {
  center: "mx-auto",
  start: "self-start w-full",
};

export default function Container({
  size = "sm",
  paddingX = "default",
  align = "center",
  className,
  children,
}: {
  size?: ContainerSize;
  paddingX?: ContainerPaddingX;
  align?: ContainerAlign;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        SIZE_CLASS[size],
        ALIGN_CLASS[align],
        PADDING_X_CLASS[paddingX],
        className,
      )}
    >
      {children}
    </div>
  );
}
