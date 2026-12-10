import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "soft" | "ghost" | "danger" | "outline";
type Size = "sm" | "md" | "lg" | "icon";

const variants: Record<Variant, string> = {
  primary:
    "bg-primary text-white hover:bg-[#17417f] active:bg-[#123567] shadow-sm disabled:bg-primary/50",
  secondary:
    "bg-navy text-white hover:bg-[#0d2342] active:bg-[#091a33] disabled:bg-navy/50",
  soft: "bg-blueLight text-primary hover:bg-[#dbe8fa] disabled:text-primary/50",
  ghost: "bg-transparent text-primary hover:bg-blueLight",
  danger: "bg-red text-white hover:bg-[#9c2b2e] disabled:bg-red/50",
  outline:
    "border border-line bg-white text-navy hover:border-primary/40 hover:bg-bg disabled:text-muted",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3 text-[13px] rounded-lg gap-1.5",
  md: "h-11 px-4 text-sm rounded-xl gap-2",
  lg: "h-12 px-5 text-[15px] rounded-xl gap-2",
  icon: "h-10 w-10 rounded-xl",
};

export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: Variant;
  size?: Size;
  className?: string;
} = {}) {
  return cn(
    "inline-flex select-none items-center justify-center font-semibold transition-colors disabled:cursor-not-allowed",
    variants[variant],
    sizes[size],
    className,
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
}) {
  return (
    <button
      type={type}
      className={buttonStyles({ variant, size, className })}
      {...props}
    />
  );
}
