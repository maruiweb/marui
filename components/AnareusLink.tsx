import type { ReactNode } from "react";
import { anareusUrl } from "@/lib/anareusUrl";

export function AnareusLink({
  href,
  campaign,
  className,
  children,
}: {
  href: string;
  campaign: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a href={anareusUrl(href, campaign)} rel="noopener" className={className}>
      {children}
    </a>
  );
}
