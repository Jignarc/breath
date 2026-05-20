/**
 * Skeleton.tsx — Cream-toned pulsing placeholder block.
 * Rounded (default rounded-xl), animates background-color between two
 * warm-cream stops. Pure CSS animation, paused via the media query in
 * src/index.css for prefers-reduced-motion users.
 */
import type { CSSProperties } from 'react';

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  className?: string;
}

/**
 * Render a pulsing cream rectangle in place of unloaded content.
 *
 * @param props - Component props
 * @param props.width - Optional explicit width (px or any CSS length string)
 * @param props.height - Optional explicit height
 * @param props.className - Tailwind classes for size or shape overrides
 * @returns A decorative div, aria-hidden
 * @example
 *   <Skeleton className="h-16 w-32" />
 */
export function Skeleton({ width, height, className }: SkeletonProps): JSX.Element {
  const style: CSSProperties = {};
  if (width !== undefined) style.width = typeof width === 'number' ? `${width}px` : width;
  if (height !== undefined) style.height = typeof height === 'number' ? `${height}px` : height;
  return (
    <div
      aria-hidden="true"
      style={style}
      className={`skeleton rounded-xl ${className ?? ''}`.trim()}
    />
  );
}
