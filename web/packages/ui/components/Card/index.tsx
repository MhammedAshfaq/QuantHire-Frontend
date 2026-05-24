"use client";

import { type ComponentPropsWithoutRef, type ReactNode } from "react";

export type CardPadding = "none" | "sm" | "md" | "lg";

export interface CardProps extends ComponentPropsWithoutRef<"div"> {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  padding?: CardPadding;
  hover?: boolean;
}

const paddingClasses: Record<CardPadding, string> = {
  none: "p-0",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
};

export function Card({
  title,
  subtitle,
  children,
  footer,
  padding = "md",
  hover = false,
  className = "",
  onClick,
  ...rest
}: CardProps) {
  const Component = onClick ? "button" : "div";

  return (
    <Component
      className={[
        "bg-white rounded-xl border border-neutral-200 dark:bg-neutral-900 dark:border-neutral-800",
        paddingClasses[padding],
        hover
          ? "transition-shadow duration-200 hover:shadow-card-hover"
          : "shadow-card",
        onClick ? "cursor-pointer text-left w-full" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      onClick={onClick as React.MouseEventHandler<HTMLElement>}
      type={onClick ? "button" : undefined}
      {...(rest as Record<string, unknown>)}
    >
      {(title || subtitle) && (
        <div className="mb-4">
          {title && (
            <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">{title}</h3>
          )}
          {subtitle && (
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">{subtitle}</p>
          )}
        </div>
      )}
      {children}
      {footer && (
        <div className="mt-4 pt-4 border-t border-neutral-200 dark:border-neutral-700">{footer}</div>
      )}
    </Component>
  );
}