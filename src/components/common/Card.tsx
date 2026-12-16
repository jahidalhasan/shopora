import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: "none" | "sm" | "md" | "lg";
}

export function Card({
  children,
  className = "",
  padding = "md",
}: CardProps) {
  const paddingClasses: Record<string, string> = {
    none: "",
    sm: "p-3",
    md: "p-5",
    lg: "p-8",
  };
  return (
    <div
      className={`card ${paddingClasses[padding]} ${className}`}
    >
      {children}
    </div>
  );
}

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | "neutral"
    | "primary"
    | "success"
    | "warning"
    | "error"
    | "outline";
}

const badgeVariants: Record<string, string> = {
  neutral: "bg-neutral-100 text-neutral-700",
  primary: "bg-primary-100 text-primary-800",
  success: "bg-green-100 text-green-800",
  warning: "bg-yellow-100 text-yellow-800",
  error: "bg-red-100 text-red-800",
  outline: "border border-neutral-300 bg-white text-neutral-700",
};

export function Badge({
  variant = "neutral",
  className = "",
  ...props
}: BadgeProps) {
  return (
    <span
      className={`badge ${badgeVariants[variant]} ${className}`}
      {...props}
    />
  );
}
