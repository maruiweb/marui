const marks = ["00", "20", "40", "60", "80", "100"];

export function Grid() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div className="tech-grid absolute inset-0 opacity-40" />
      <div className="absolute inset-y-0 left-3 hidden w-10 flex-col justify-between py-32 font-mono text-[9px] tracking-[0.2em] text-muted md:flex">
        {marks.map((mark) => (
          <span key={mark}>Y{mark}</span>
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-3 hidden items-center justify-between px-16 font-mono text-[9px] tracking-[0.2em] text-muted md:flex">
        <span>X00</span>
        <span>SCALE · 1 : 1</span>
        <span>X100</span>
      </div>
    </div>
  );
}
