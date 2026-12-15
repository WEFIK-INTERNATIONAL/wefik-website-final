// One small drawing per process step. Parts with a "pi-" class animate when the
// step appears (see studio.css).
const LIME = "#a3e635";
const PAPER = "#f9f9f9";
const INK = "#16240a";
const solid = {
  stroke: INK,
  strokeWidth: 2.5,
  strokeLinejoin: "round",
  strokeLinecap: "round",
};
const line = {
  fill: "none",
  stroke: LIME,
  strokeWidth: 4,
  strokeLinejoin: "round",
  strokeLinecap: "round",
};

const ART = [
  // discovery: a magnifying glass finding sparks
  <g key="discovery">
    <g className="pi-seek">
      <path d="M72 72 L98 98" {...line} strokeWidth="11" />
      <circle cx="52" cy="52" r="30" fill={PAPER} {...solid} />
      <circle cx="52" cy="52" r="20" fill="#dff5b4" {...solid} />
      <path d="M41 46c3-6 8-8 13-8" {...line} stroke={INK} strokeWidth="2.5" />
    </g>
    <g className="pi-pop" {...line}>
      <path d="M95 22v16M87 30h16" />
      <path d="M18 92v10M13 97h10" />
    </g>
  </g>,
  // strategy: a bulb switching on
  <g key="strategy">
    <g className="pi-pop" {...line}>
      <path d="M60 6v11M24 20l8 8M96 20l-8 8M12 53h11M108 53H97" />
    </g>
    <path
      d="M60 25c-17 0-29 12-29 28 0 11 8 16 12 23l2 8h30l2-8c4-7 12-12 12-23 0-16-12-28-29-28z"
      fill={PAPER}
      {...solid}
    />
    <path d="M50 58l10 9 10-9M60 67v17" {...line} stroke={INK} />
    <rect x="45" y="85" width="30" height="10" rx="4" fill={LIME} {...solid} />
    <rect x="50" y="96" width="20" height="8" rx="4" fill={LIME} {...solid} />
  </g>,
  // design and build: a window with code and a pointer
  <g key="build">
    <rect
      x="12"
      y="24"
      width="92"
      height="68"
      rx="10"
      fill={PAPER}
      {...solid}
    />
    <path
      d="M12 41h92V34a10 10 0 0 0-10-10H22a10 10 0 0 0-10 10z"
      fill={LIME}
      {...solid}
    />
    <g className="pi-draw" {...line} stroke="#38611a">
      <path pathLength="1" d="M42 55L30 66l12 11" />
      <path pathLength="1" d="M66 53L54 80" />
      <path pathLength="1" d="M76 55l12 11-12 11" />
    </g>
    <path
      className="pi-cursor"
      d="M82 76l28 11-12 5-6 13z"
      fill={LIME}
      {...solid}
    />
  </g>,
  // launch: a rocket lifting off
  <g key="launch">
    <g className="pi-puffs" fill={PAPER} opacity="0.85">
      <circle cx="44" cy="108" r="7" />
      <circle cx="60" cy="112" r="9" />
      <circle cx="76" cy="108" r="7" />
    </g>
    <g className="pi-lift">
      <path d="M46 62L30 80v16l18-10z" fill={LIME} {...solid} />
      <path d="M74 62l16 18v16L72 86z" fill={LIME} {...solid} />
      <path
        d="M60 8c16 14 22 36 14 78H46C38 44 44 22 60 8z"
        fill={PAPER}
        {...solid}
      />
      <circle cx="60" cy="44" r="10" fill={LIME} {...solid} />
      <path d="M52 88h16l-8 14z" fill={LIME} {...solid} />
    </g>
  </g>,
  // grow: bars rising under a trend line
  <g key="grow">
    <g className="pi-grow" fill={PAPER} {...solid}>
      <rect x="18" y="74" width="18" height="30" rx="4" />
      <rect x="45" y="58" width="18" height="46" rx="4" />
      <rect x="72" y="42" width="18" height="62" rx="4" fill={LIME} />
    </g>
    <g className="pi-draw" {...line} strokeWidth="5">
      <path pathLength="1" d="M16 56l26-18 20 8 36-30" />
      <path pathLength="1" d="M80 15h19v19" />
    </g>
  </g>,
];

export default function ProcessIcon({ step }) {
  return (
    <span className="proc-ic" aria-hidden="true">
      <svg viewBox="0 0 120 120">{ART[step]}</svg>
    </span>
  );
}
