import { type ButtonHTMLAttributes, type AnchorHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: "sm" | "md" | "lg";
  asChild?: boolean;
}

interface AnchorButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: Variant;
  size?: "sm" | "md" | "lg";
  asChild?: boolean;
}

const base =
  "inline-flex items-center justify-center rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus:ring-2 focus:ring-offset-2";

const variants: Record<Variant, string> = {
  primary: "bg-primary-600 text-white focus:ring-primary-500 hover:bg-primary-700 active:bg-primary-700",
  secondary:
    "bg-neutral-100 text-neutral-900 border border-neutral-200 focus:ring-neutral-300 hover:bg-neutral-200 active:bg-neutral-200",
  outline:
    "border border-neutral-300 text-neutral-700 bg-white focus:ring-neutral-400 hover:bg-neutral-50 active:bg-neutral-50",
  ghost: "text-neutral-600 hover:bg-neutral-100 focus:ring-neutral-300",
  danger: "bg-error text-white focus:ring-error-500 hover:bg-error/90",
};

const sizes: Record<string, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2.5 text-sm",
  lg: "px-6 py-3 text-base",
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled}
      {...props}
    />
);
}

export function LinkButton({
  variant = "primary",
  size = "md",
  className = "",
  disabled,
  ...props
}: AnchorButtonProps) {
  return (
    <a
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled}
      {...props}
    />
);
}
