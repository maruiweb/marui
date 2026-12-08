export function SectionLabel({ index, code }: { index: string; code: string }) {
  return (
    <p className="font-mono text-[11px] tracking-[0.22em] text-muted uppercase">
      <span className="text-text">{index}</span>
      <span className="mx-2 text-line">—</span>
      <span>{code}</span>
    </p>
  );
}
