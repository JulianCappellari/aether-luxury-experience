/**
 * South elevation, redrawn from Codex's D02 source (same 8/14/8 m bands and
 * 24 px/m scale, shifted into a 900×240 viewBox) so each band can be drawn and
 * filled in step with the narrative. Labels live in HTML below the drawing so
 * they stay legible at every width.
 */
export function Elevation({ className }: { className?: string }) {
  const mullions = [338, 394, 450, 506, 562];
  const strata = [92, 104, 116, 128, 140, 152];
  return (
    <svg className={className} viewBox="0 0 900 240" role="img" aria-labelledby="elev-title elev-desc">
      <title id="elev-title">South elevation of Vesper Lake Residence</title>
      <desc id="elev-desc">
        From west to east: an 8 metre walnut suite, a 14 metre bronze and glass pavilion and an 8 metre limestone wall,
        joined by one flat overhanging slab. Illustrative, fictional dimensions.
      </desc>
      <defs>
        <pattern id="elev-walnut" width="8" height="10" patternUnits="userSpaceOnUse">
          <rect width="8" height="10" fill="#4a3c2f" />
          <path d="M1 0v10M5 0v10" stroke="#7d634b" strokeWidth=".7" />
        </pattern>
        <linearGradient id="elev-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5d6c69" />
          <stop offset="1" stopColor="#46544f" />
        </linearGradient>
      </defs>

      {/* Ground and rock line */}
      <path data-draw d="M20 178 H880" pathLength={1} stroke="#6e5640" strokeWidth="1" fill="none" />

      {/* West: walnut suite */}
      <g data-band="west">
        <rect data-fill x="90" y="72" width="192" height="94" fill="url(#elev-walnut)" />
        <rect data-fill x="131" y="86" width="109" height="64" fill="#58645f" />
      </g>
      {/* Centre: glass pavilion */}
      <g data-band="centre">
        <rect data-fill x="282" y="72" width="336" height="94" fill="url(#elev-glass)" />
        <path data-fill d="M293 160l60-58h36l-60 58zm129 0 60-58h22l-60 58zm117 0 52-50h12l-52 50z" fill="#71827b" />
      </g>
      {/* East: limestone wall */}
      <g data-band="east">
        <rect data-fill x="618" y="72" width="192" height="94" fill="#cec0aa" />
        <path data-fill d={strata.map((y) => `M618 ${y}H810`).join('')} stroke="#9a876e" strokeOpacity=".7" strokeWidth=".8" fill="none" />
      </g>

      {/* Line work */}
      <g stroke="#2a2723" strokeWidth="1.4" fill="none">
        <path data-draw pathLength={1} d="M66 61H834V72H66Z" />
        <path data-draw pathLength={1} d="M90 72V166H810V72" />
        <path data-draw pathLength={1} d="M282 72V166M618 72V166" />
        <path data-draw pathLength={1} d="M131 86H240V150H131Z" />
        <path data-draw pathLength={1} d={mullions.map((x) => `M${x} 72V166`).join('')} strokeWidth="2.4" />
        <path data-draw pathLength={1} d="M66 166H834V175H66Z" />
      </g>

      {/* Dimension line */}
      <g stroke="#6e5640" strokeWidth="1" fill="none">
        <path data-draw pathLength={1} d="M90 206H810" />
        <path data-draw pathLength={1} d="M90 198v16M282 198v16M618 198v16M810 198v16" />
      </g>
    </svg>
  );
}
