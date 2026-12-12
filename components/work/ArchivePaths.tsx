import { Drawn } from "@/components/work/Drawn";
import { delay } from "@/components/work/svg";

const paths = [
  {
    label: "Save immediately",
    title: "A risky precedent",
    text: "The next agent can read the unchecked diagnosis and use it to dismiss a similar alert.",
  },
  {
    label: "Check first",
    title: "A record on hold",
    text: "The diagnosis stays out of search results until an independent check confirms it.",
  },
];

export function ArchivePaths() {
  return (
    <Drawn className="wk text-center">
      <svg viewBox="0 0 96 76" width="96" height="76" className="mx-auto" fill="none" stroke="currentColor" aria-hidden="true">
        <path d="M19 54V5h39l9 9v43M26 61V12h39l9 9v43" stroke="var(--color-muted)" />
        <path fill="var(--color-paper)" d="M33 70V19h38l10 10v41zM71 19v10h10M41 36h31M41 42h24" />
        <path className="wk-draw stroke-signal-ink" pathLength="1" strokeWidth="1.7" d="M49 51l14 12m0-12L49 63" />
      </svg>
      <div className="mt-4 font-mono text-[11px] uppercase tracking-widest text-muted">One missed fault</div>
      <div className="serif mt-1 text-2xl text-ink">Ticket closed as “normal drift”</div>
      <svg aria-hidden="true" width="100%" height="76" className="my-2" stroke="currentColor" fill="none">
        <line x1="50%" x2="50%" y1="0" y2="26" />
        {["25%", "75%"].map((x, i) => (
          <g key={x} className="wk-fade" style={delay(280 + 140 * i)}>
            <line x1="50%" x2={x} y1="26" y2="26" />
            <line x1={x} x2={x} y1="26" y2="71" />
            <svg x={x} y="61" overflow="visible">
              <path d="M-5 4 0 10 5 4" />
            </svg>
          </g>
        ))}
      </svg>
      <div className="grid grid-cols-2 divide-x divide-line">
        {paths.map(({ label, title, text }, i) => (
          <div key={label} className="wk-fade px-2 sm:px-7" style={delay(480 + i * 120)}>
            <div className="font-mono text-[10px] uppercase tracking-wider text-muted">{label}</div>
            <div className="serif mt-3 text-lg text-ink sm:text-2xl">{title}</div>
            <div className="mt-3 text-sm text-ink-2">{text}</div>
          </div>
        ))}
      </div>
    </Drawn>
  );
}
