import { PLAN, planOnlyAreas, toPlan, zones, type ZoneId } from '@/content/residence';

/**
 * Interactive plan drawn from the bible's metre grid with the D01 contract
 * (viewBox 900×640, origin 90/124, 24 px/m). Purely presentational: the
 * selectable controls are HTML buttons layered above it.
 */
export function ResidencePlan({ active, hovered, className, labelClass }: {
  active: ZoneId;
  hovered: ZoneId | null;
  className?: string;
  labelClass?: string;
}) {
  const env = toPlan({ x: 0, y: 0, w: 30, h: 10 });
  const terrace = toPlan({ x: 0, y: 10, w: 30, h: 5 });
  const pool = toPlan({ x: 9, y: 15, w: 18, h: 3.5 });
  const fillFor = (id: string) => {
    if (id === active || id === hovered) return '#D0B58A';
    return undefined;
  };

  return (
    <svg className={className} viewBox={`0 0 ${PLAN.viewBox.width} ${PLAN.viewBox.height}`} role="img" aria-labelledby="plan-title plan-desc">
      <title id="plan-title">Vesper Lake Residence — illustrative plan</title>
      <desc id="plan-desc">
        North is up. The suite is at the west end and the entry at the east. A gallery runs behind the living and
        dining pavilion. The terrace and a single infinity pool face the lake to the south.
      </desc>
      <defs>
        <pattern id="plan-stone" width="15" height="15" patternUnits="userSpaceOnUse">
          <path d="M0 14.5h15" stroke="#D0B58A" strokeOpacity=".14" />
        </pattern>
        <pattern id="plan-water" width="38" height="10" patternUnits="userSpaceOnUse">
          <path d="M1 8h16m10-5h10" stroke="#D3DFDB" strokeOpacity=".35" />
        </pattern>
      </defs>
      <rect width="900" height="640" fill="#171A18" />

      {/* Lake band */}
      <rect x="0" y="590" width="900" height="50" fill="#667574" opacity=".3" />

      {/* Plan-only areas */}
      {planOnlyAreas.map((a) => {
        const r = toPlan(a.rect);
        return <rect key={a.id} {...r} fill="#CEC0AA" opacity={a.id === 'entry' ? 0.14 : 0.07} />;
      })}
      {/* Selectable zones */}
      {zones.map((z) => {
        const r = toPlan(z.rect);
        const base = z.id === 'pool' ? '#667574' : '#CEC0AA';
        const baseOpacity = z.id === 'pool' ? 0.42 : z.id === 'terrace' ? 0.1 : 0.08;
        const accent = fillFor(z.id);
        return (
          <g key={z.id}>
            <rect {...r} fill={base} opacity={baseOpacity} />
            {z.id === 'terrace' && <rect {...r} fill="url(#plan-stone)" />}
            {z.id === 'pool' && <rect {...r} fill="url(#plan-water)" />}
            <rect {...r} fill={accent ?? 'transparent'} opacity={z.id === active ? 0.32 : accent ? 0.16 : 0} style={{ transition: 'opacity 320ms ease, fill 320ms ease' }} />
          </g>
        );
      })}

      {/* Walls and openings */}
      <g fill="none" stroke="#F3EBDF" strokeWidth="2.25" data-plan-draw>
        <path d={`M${env.x} ${env.y + env.height}V${env.y}h590m57 0h73v${env.height}H${env.x}`} />
        <path d={`M${terrace.x} ${terrace.y}v${terrace.height}h${terrace.width}V${terrace.y}`} strokeWidth="1.5" strokeOpacity=".7" />
        <path d="M282 124v22m0 31v187m336-240v22m0 31v187" />
        <path d="M282 196h51m47 0h105m47 0h86M450 269v95" strokeOpacity=".4" strokeWidth="2" />
        <path d={`M${pool.x} ${pool.y}h${pool.width}v${pool.height}H${pool.x}Z`} strokeWidth="1.5" />
      </g>
      {/* South glazing */}
      <g fill="none" stroke="#8FB0AB">
        <path d="M129 364h107m53 0h322" strokeWidth="3.5" />
        <path d="M318 359v10m50-10v10m50-10v10m50-10v10m50-10v10m50-10v10" strokeWidth="1.5" />
      </g>
      {/* Furniture hints */}
      <g fill="none" stroke="#D0B58A" strokeOpacity=".4" strokeWidth="1.4">
        <rect x="116" y="190" width="73" height="64" rx="3" />
        <rect x="305" y="213" width="121" height="23" rx="4" />
        <rect x="330" y="246" width="70" height="17" rx="3" />
        <rect x="478" y="214" width="111" height="24" rx="2" />
        <path d="M685 184h106m-106 10h106m-106 10h106" />
      </g>

      {/* Labels (hidden on narrow screens where HTML markers carry the names) */}
      <g className={labelClass} fill="#CEC0AA" fontFamily="var(--font-sans), sans-serif" fontSize="15" textAnchor="middle" letterSpacing="1.2">
        <text x="450" y="163">GALLERY</text>
        <text x="714" y="248">ENTRY &amp; SERVICE</text>
      </g>
      {/* North arrow, arrival and scale */}
      <g fill="none" stroke="#D0B58A" strokeWidth="1.5" strokeLinecap="round">
        <path d="M708 70v38m-6-7 6 7 6-7" />
        <path d="M842 92V58m-6 7 6-7 6 7" />
        <path d="M90 612v-6h120v6m-60 0v-6" />
      </g>
      <g className={labelClass} fill="#CEC0AA" fontFamily="var(--font-sans), sans-serif" fontSize="15">
        <text x="708" y="60" textAnchor="middle">Arrival</text>
        <text x="842" y="50" textAnchor="middle">N</text>
        <text x="90" y="632">0</text>
        <text x="210" y="632" textAnchor="end">5 m</text>
      </g>
    </svg>
  );
}
