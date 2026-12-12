import { Drawn } from "@/components/work/Drawn";
import { Label, delay } from "@/components/work/svg";

// Reference profile mocvd_insitu_reflectance, bindings.yaml and plm_overrides.yaml.
const steps = [
  ["Signal", "A change in reflected light", "Which part produced the 405 nm reading?"],
  ["Part", "Optical head", "The device profile links the reading to the head that houses the LED."],
  ["Change order", "ECO-2510 · A → B", "Revision B replaces the original LED with a more stable light source."],
  ["Fleet", "Check the serial numbers", "Service records show which machines still use revision A."],
];

function Optics() {
  return (
    <svg viewBox="0 0 360 392" aria-hidden="true" fill="none" stroke="currentColor"
      className="mx-auto w-full max-w-[25rem] text-ink">
      <g stroke="var(--color-line-strong)" strokeDasharray="9 3 2 3">
        <path d="M180 6V386M22 310H338M76 80H284" />
        <path d="M104 85V213M256 85V213" strokeDasharray="3 5" />
      </g>
      {/* The housing, emitter and retaining ring share the same projected axis. */}
      <g className="wk-fade" strokeWidth="1.2">
        <path d="M104 55v40a76 32 0 0 0 152 0V55" fill="var(--color-paper-2)" />
        <ellipse cx="180" cy="55" rx="76" ry="32" fill="var(--color-paper)" />
        <ellipse cx="180" cy="55" rx="61" ry="25" />
        <path d="M104 84a76 32 0 0 0 152 0" />
        <path d="M155 35v19a25 10 0 0 0 50 0V35" fill="var(--color-paper)" />
        <ellipse cx="180" cy="35" rx="25" ry="10" fill="var(--color-paper)" />
        <ellipse cx="180" cy="35" rx="17" ry="6" />
        {[-48, -42, -36, -30, -24].map((x) => (
          <path key={x} d={`M${180 + x} ${96 - x * x / 340}v10`} strokeWidth=".8" />
        ))}
      </g>
      <g className="wk-fade" style={delay(120)}>
        <path d="M104 206v11a76 32 0 0 0 152 0v-11" />
        <ellipse cx="180" cy="206" rx="76" ry="32" fill="var(--color-paper)" />
        <ellipse cx="180" cy="206" rx="53" ry="22" />
        {Array.from({ length: 10 }, (_, i) => {
          const a = i * Math.PI / 5;
          return <ellipse key={i} cx={180 + 65 * Math.cos(a)} cy={206 + 27 * Math.sin(a)} rx="3" ry="1.5" />;
        })}
        <path d="M65 310v5a115 48 0 0 0 230 0v-5" />
        <ellipse cx="180" cy="310" rx="115" ry="48" fill="var(--color-paper)" />
        <ellipse cx="180" cy="310" rx="108" ry="45" strokeWidth=".6" strokeDasharray="2 3" />
      </g>
      <g className="stroke-signal-ink">
        <path d="M139 151v10a41 16 0 0 0 82 0v-10" fill="var(--color-paper)" />
        <ellipse cx="180" cy="151" rx="41" ry="16" fill="var(--color-paper)" />
        <ellipse cx="180" cy="151" rx="28" ry="10" />
        <ellipse cx="180" cy="151" rx="10" ry="4" fill="var(--color-signal)" />
        <path className="wk-draw" style={delay(340)} pathLength="1" strokeWidth="1.6" d="M165 175 180 310 195 175" />
        <path d="M189 186l6-11 4 12" />
        <ellipse cx="180" cy="310" rx="6" ry="2.5" fill="var(--color-signal)" />
      </g>
      <g strokeWidth=".8">
        <path d="M117 65 85 33H8M119 325l-39 44H8" />
        <path className="stroke-signal-ink" d="M215 151l42-26h95" />
      </g>
      <g stroke="none">
        <Label x="8" y="26" size={12} tone="ink">Head</Label>
        <Label x="352" y="118" textAnchor="end" size={12} tone="signal" caps={false}>405 nm LED</Label>
        <Label x="8" y="362" size={12} tone="ink">Wafer</Label>
      </g>
    </svg>
  );
}

export function DigitalThread() {
  return (
    <Drawn className="wk grid items-center gap-8 md:grid-cols-2 md:gap-12">
      <Optics />
      <ol>
        {steps.map(([label, title, copy], i) => (
          <li key={label} className="wk-fade relative border-l rule pl-6 pb-6 last:pb-0" style={delay(150 * i)}>
            <span aria-hidden="true" className={`absolute top-1 -left-[4.5px] h-2 w-2 border ${i === 2 ? "border-signal bg-signal" : "border-muted bg-paper"}`} />
            <div className="note">0{i + 1} / {label}</div>
            <div className="serif mt-1 text-[1.4rem] text-ink">{title}</div>
            <div className="mt-1 text-sm text-ink-2">{copy}</div>
          </li>
        ))}
      </ol>
    </Drawn>
  );
}
