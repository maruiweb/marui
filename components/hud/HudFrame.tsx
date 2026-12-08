import type { ReactNode } from "react";

export function HudFrame({
  children,
  className = "",
  hot = false,
  hoverSignal = false,
  reveal = false,
}: {
  children: ReactNode;
  className?: string;
  hot?: boolean;
  hoverSignal?: boolean;
  reveal?: boolean;
}) {
  const edge = hot
    ? "border-signal"
    : reveal
      ? "border-transparent transition-colors duration-200 group-hover:border-signal group-focus-visible:border-signal"
      : hoverSignal
      ? "border-text transition-colors duration-200 group-hover:border-signal group-focus-within:border-signal"
      : "border-text";
  return (
    <div className={`relative ${className}`}>
      <span aria-hidden className={`pointer-events-none absolute top-0 left-0 size-3.5 border-t border-l ${edge}`} />
      <span aria-hidden className={`pointer-events-none absolute top-0 right-0 size-3.5 border-t border-r ${edge}`} />
      <span aria-hidden className={`pointer-events-none absolute bottom-0 left-0 size-3.5 border-b border-l ${edge}`} />
      <span aria-hidden className={`pointer-events-none absolute right-0 bottom-0 size-3.5 border-r border-b ${edge}`} />
      {children}
    </div>
  );
}
