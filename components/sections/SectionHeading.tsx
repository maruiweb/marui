import { SectionLabel } from "@/components/hud/SectionLabel";

export function SectionHeading({
  index,
  code,
  title,
  lead,
}: {
  index: string;
  code: string;
  title: string;
  lead?: string;
}) {
  return (
    <div className="mx-auto grid max-w-[1680px] gap-6 px-5 md:px-10 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <SectionLabel index={index} code={code} />
      </div>
      <div className="lg:col-span-8">
        <h2 className="font-display text-[clamp(2.1rem,5vw,4.25rem)] leading-[0.92] tracking-tight text-text uppercase">
          {title}
        </h2>
        {lead ? <p className="mt-5 max-w-[62ch] text-base leading-relaxed text-text md:text-lg">{lead}</p> : null}
      </div>
    </div>
  );
}
