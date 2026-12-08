import { cs } from "@/lib/content";

export function DistributorBadge({ className = "" }: { className?: string }) {
  return (
    <p className={`inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-muted uppercase ${className}`}>
      <span aria-hidden className="size-1.5 shrink-0 bg-coyote" />
      <span>{cs.brand.badge}</span>
    </p>
  );
}
