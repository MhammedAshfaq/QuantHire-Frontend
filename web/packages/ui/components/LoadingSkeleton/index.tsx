"use client";

export type LoadingSkeletonVariant = "text" | "circular" | "rectangular";

export interface LoadingSkeletonProps {
  variant?: LoadingSkeletonVariant;
  width?: string | number;
  height?: string | number;
  count?: number;
  className?: string;
}

function resolveSize(val: string | number | undefined): string | number | undefined {
  if (val === undefined) return undefined;
  if (typeof val === "number") return val;
  return val;
}

const variantDefaults: Record<
  LoadingSkeletonVariant,
  { width?: string; height?: string; rounded: string }
> = {
  text: { height: "1rem", rounded: "rounded" },
  circular: { width: "2.5rem", height: "2.5rem", rounded: "rounded-full" },
  rectangular: { height: "6rem", rounded: "rounded-lg" },
};

export function LoadingSkeleton({
  variant = "text",
  width,
  height,
  count = 1,
  className = "",
}: LoadingSkeletonProps) {
  const defaults = variantDefaults[variant];

  const resolvedWidth = width ?? defaults.width;
  const resolvedHeight = height ?? defaults.height;

  const style: React.CSSProperties = {
    width: resolveSize(resolvedWidth),
    height: resolveSize(resolvedHeight),
  };

  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={style}
          className={[
            "animate-pulse bg-neutral-200",
            defaults.rounded,
            i < count - 1 ? "mb-2" : "", // gap between items when count > 1
            className,
          ]
            .filter(Boolean)
            .join(" ")}
          aria-hidden="true"
        />
      ))}
    </>
  );
}