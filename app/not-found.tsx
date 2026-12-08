import type { Metadata } from "next";
import { AnareusLink } from "@/components/AnareusLink";
import { Grid } from "@/components/hud/Grid";
import { cs } from "@/lib/content";
import { ctaClass, ghostClass } from "@/lib/cta";

export const metadata: Metadata = {
  title: `${cs.notFound.title} · Tokyo Marui CZ`,
};

export default function NotFound() {
  return (
    <main className="relative flex min-h-svh flex-col overflow-hidden">
      <Grid />
      <div className="pointer-events-none absolute inset-5 md:inset-8">
        <span className="absolute top-0 left-0 size-6 border-t border-l border-text/60" />
        <span className="absolute top-0 right-0 size-6 border-t border-r border-text/60" />
        <span className="absolute bottom-0 left-0 size-6 border-b border-l border-text/60" />
        <span className="absolute right-0 bottom-0 size-6 border-r border-b border-text/60" />
      </div>

      <header className="relative z-10 flex items-center justify-between px-5 py-5 md:px-10">
        <a href="/" className="font-display text-lg tracking-tight text-text uppercase">
          {cs.brand.wordmark}
        </a>
        <p className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase">{cs.notFound.status}</p>
      </header>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 pb-16 text-center">
        <div aria-hidden className="relative mb-8 size-28 md:size-36">
          <span className="absolute inset-3 rounded-full border border-signal/70" />
          <span className="absolute top-0 left-1/2 h-5 w-px -translate-x-1/2 bg-signal" />
          <span className="absolute bottom-0 left-1/2 h-5 w-px -translate-x-1/2 bg-signal" />
          <span className="absolute top-1/2 left-0 h-px w-5 -translate-y-1/2 bg-signal" />
          <span className="absolute top-1/2 right-0 h-px w-5 -translate-y-1/2 bg-signal" />
          <span className="absolute top-1/2 left-1/2 size-2 -translate-1/2 bg-signal" />
          <span className="absolute top-[18%] left-[68%] size-2 rounded-full border border-text/70" />
          <span className="absolute top-[62%] left-[22%] size-2 rounded-full border border-text/70" />
          <span className="absolute top-[74%] left-[78%] size-2 rounded-full border border-text/70" />
        </div>
        <p className="font-mono text-[11px] tracking-[0.22em] text-signal uppercase">{cs.notFound.code}</p>
        <h1 className="mt-4 font-display text-[clamp(3rem,10vw,7rem)] leading-[0.86] tracking-tight text-text uppercase">
          {cs.notFound.title}
        </h1>
        <p className="mt-5 max-w-[42ch] text-base leading-relaxed text-text md:text-lg">{cs.notFound.lead}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a href="/" className={ctaClass}>
            {cs.notFound.home}
          </a>
          <a href={`/#${cs.news.id}`} className={ghostClass}>
            {cs.notFound.news}
          </a>
          <AnareusLink href={cs.links.catalog} campaign="404" className={ghostClass}>
            {cs.notFound.catalog}
          </AnareusLink>
        </div>
      </div>
    </main>
  );
}
