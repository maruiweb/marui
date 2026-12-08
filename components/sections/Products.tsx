import Image from "next/image";
import { AnareusLink } from "@/components/AnareusLink";
import { HudFrame } from "@/components/hud/HudFrame";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { TiltCard } from "@/components/TiltCard";
import { cs, products } from "@/lib/content";
import { ctaClass } from "@/lib/cta";
import { getStock } from "@/lib/stock";

const NEW_COUNT = 3;
const SPEC_KEYS = ["length", "weight", "capacity", "power"] as const;

export async function Products() {
  const stock = await getStock(products.map((product) => product.url));

  return (
    <section id={cs.news.id} className="scroll-mt-28 border-t border-line py-24 md:py-32">
      <SectionHeading index={cs.news.index} code={cs.news.code} title={cs.news.title} lead={cs.news.lead} />
      <ul className="mt-14 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 md:mx-auto md:grid md:max-w-[1680px] md:grid-cols-2 md:gap-5 md:overflow-visible md:px-10 md:pb-0 lg:grid-cols-3">
        {products.map((product, index) => {
          const available = stock[product.url];
          return (
            <li key={product.slug} className="w-[84vw] max-w-[440px] shrink-0 snap-start md:w-auto md:max-w-none">
              <AnareusLink href={product.url} campaign={cs.news.campaign} className="group block h-full outline-none">
                <TiltCard className="h-full">
                  <HudFrame reveal className="h-full p-1.5">
                    <article className="flex h-full flex-col overflow-hidden bg-panel">
                      <div className="product-field relative aspect-[16/10] overflow-hidden">
                        {index < NEW_COUNT ? (
                          <span className="absolute top-3 left-3 z-10 bg-signal px-2 py-1 font-mono text-[10px] tracking-[0.18em] text-black uppercase">
                            {cs.news.badge}
                          </span>
                        ) : null}
                        {available ? (
                          <span className="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 bg-bg/85 px-2 py-1 font-mono text-[10px] tracking-[0.18em] text-text uppercase">
                            <span
                              aria-hidden
                              className={`size-1.5 rounded-full ${available === "in" ? "bg-[#6fd47a]" : "bg-coyote"}`}
                            />
                            {cs.news.stock[available]}
                          </span>
                        ) : null}
                        <div className="tilt-target absolute inset-0">
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            sizes="(max-width: 767px) 84vw, (max-width: 1023px) 46vw, (max-width: 1680px) 31vw, 540px"
                            quality={82}
                            className="object-contain p-[8%] drop-shadow-[0_14px_14px_rgba(0,0,0,0.16)] transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                          />
                        </div>
                        <div aria-hidden className="tilt-glare pointer-events-none absolute inset-0" />
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">{product.tag}</p>
                        <h3 className="mt-2 font-display text-[1.35rem] leading-tight tracking-tight text-text uppercase">
                          {product.name}
                        </h3>
                        <p className="mt-2 mb-5 text-sm leading-relaxed text-text">{product.desc}</p>
                        <dl className="mt-auto grid grid-cols-4 border-t border-line pt-4">
                          {SPEC_KEYS.map((key) => (
                            <div key={key} className="min-w-0 pr-2">
                              <dt className="font-mono text-[9px] tracking-[0.16em] text-muted uppercase">{cs.news.specs[key]}</dt>
                              <dd className="mt-1 font-mono text-[11px] leading-snug text-text">{product.specs[key]}</dd>
                            </div>
                          ))}
                        </dl>
                        <span
                          aria-hidden
                          className="ml-auto pt-4 font-mono text-base text-muted transition-[transform,color] duration-300 group-hover:translate-x-1.5 group-hover:text-signal"
                        >
                          →
                        </span>
                      </div>
                    </article>
                  </HudFrame>
                </TiltCard>
              </AnareusLink>
            </li>
          );
        })}
      </ul>
      <div className="mx-auto mt-12 max-w-[1680px] px-5 md:px-10">
        <AnareusLink href={cs.links.catalog} campaign={cs.news.campaign} className={ctaClass}>
          {cs.cta.catalog}
        </AnareusLink>
      </div>
    </section>
  );
}
