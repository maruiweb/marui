import { AnareusLink } from "@/components/AnareusLink";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { TacticalMap } from "@/components/sections/TacticalMap";
import { cs } from "@/lib/content";
import { ctaClass } from "@/lib/cta";

const store = cs.store;

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] gap-4 border-t border-line py-4">
      <dt className="pt-0.5 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">{label}</dt>
      <dd className="text-sm leading-relaxed text-text">{children}</dd>
    </div>
  );
}

export function Store() {
  return (
    <section id={store.id} className="scroll-mt-28 border-t border-line py-24 md:py-32">
      <SectionHeading index={store.index} code={store.code} title={store.title} lead={store.lead} />
      <div className="mx-auto mt-14 grid max-w-[1680px] gap-6 px-5 md:px-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <TacticalMap />
        </div>
        <div className="flex flex-col lg:col-span-4">
          <address className="not-italic">
            <p className="font-display text-[clamp(1.8rem,3vw,2.6rem)] leading-[0.95] tracking-tight text-text uppercase">
              {store.address}
            </p>
            <p className="mt-2 font-display text-xl tracking-tight text-muted uppercase">{store.city}</p>
            <dl className="mt-8">
              {store.hours.map((item) => (
                <Row key={item.label} label={item.label}>
                  <span className="font-mono tabular-nums">{item.value}</span>
                </Row>
              ))}
              <Row label="Telefon">
                <a href={store.phoneHref} className="font-mono underline-offset-4 hover:text-signal hover:underline">
                  {store.phone}
                </a>
              </Row>
              <Row label="E-mail">
                <a
                  href={`mailto:${store.email}`}
                  className="font-mono underline-offset-4 hover:text-signal hover:underline"
                >
                  {store.email}
                </a>
              </Row>
              {store.transit.map((item) => (
                <Row key={item.label} label={item.label}>
                  {item.value}
                </Row>
              ))}
            </dl>
          </address>
          <p className="mt-2 text-xs leading-relaxed text-muted">{store.hoursNote}</p>
          <div className="mt-8 lg:mt-auto lg:pt-8">
            <AnareusLink href={store.source} campaign={store.campaign} className={`${ctaClass} w-full`}>
              {store.cta} →
            </AnareusLink>
          </div>
        </div>
      </div>
    </section>
  );
}
