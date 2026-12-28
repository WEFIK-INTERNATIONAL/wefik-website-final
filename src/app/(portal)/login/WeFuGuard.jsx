"use client";

// WeFu, the WEFIK chat mascot, guarding the sign-in. Like Telegram's monkey,
// it watches you type your email, covers its eyes for the password, peeks
// when you show it, thinks while signing in, shakes its head at a wrong
// password, dozes while locked out and hops when you get in.
// mood: idle | email | password | peek | loading | error | locked | success
// look: -1 (left) to 1 (right), where the eyes point while you type.

const LIME = "#a3e635";

export default function WeFuGuard({ mood = "idle", look = 0 }) {
  const x = Math.max(-1, Math.min(1, look)) * 3.2;
  const y = mood === "email" ? 2 : 0;
  return (
    <svg className="wa-bot" data-mood={mood} viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <radialGradient id="wa-bulb" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={LIME} stopOpacity="0.9" />
          <stop offset="1" stopColor={LIME} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="wa-face" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={LIME} stopOpacity="0.22" />
          <stop offset="1" stopColor={LIME} stopOpacity="0.08" />
        </linearGradient>
        <clipPath id="wa-hand-clip">
          <rect x="0" y="0" width="120" height="104" />
        </clipPath>
      </defs>

      <g className="float">
        {/* Sparkles for a successful sign-in */}
        {[
          [14, 34, 0],
          [104, 28, 0.1],
          [100, 88, 0.2],
          [18, 86, 0.15],
        ].map(([cx, cy, d]) => (
          <path
            key={`${cx}-${cy}`}
            className="sparkle"
            style={{ animationDelay: `${d}s` }}
            d={`M${cx} ${cy - 6}L${cx + 1.6} ${cy - 1.6}L${cx + 6} ${cy}L${cx + 1.6} ${cy + 1.6}L${cx} ${cy + 6}L${cx - 1.6} ${cy + 1.6}L${cx - 6} ${cy}L${cx - 1.6} ${cy - 1.6}Z`}
            fill={LIME}
          />
        ))}

        <g className="head">
          {/* Antenna */}
          <circle className="bulb-glow" cx="60" cy="13" r="11" fill="url(#wa-bulb)" />
          <path d="M60 30V17" stroke={LIME} strokeWidth="3" strokeLinecap="round" className="stroke-tint" />
          <circle className="bulb tint" cx="60" cy="13" r="4.5" fill={LIME} />

          {/* Head */}
          <rect x="22" y="30" width="76" height="70" rx="26" fill="url(#wa-face)" />
          <rect
            x="22"
            y="30"
            width="76"
            height="70"
            rx="26"
            fill="none"
            stroke={LIME}
            strokeWidth="3"
            className="stroke-tint"
          />

          {/* Normal face */}
          <g className="eyes" style={{ transform: `translateY(${y}px)` }}>
            <g className="blink">
              <circle cx="45" cy="60" r="9" fill={LIME} />
              <circle cx="75" cy="60" r="9" fill={LIME} />
            </g>
            <g className="pupils" style={{ transform: `translate(${x}px, 0)` }}>
              <circle cx="47" cy="57.5" r="2.6" fill="#fff" />
              <circle cx="77" cy="57.5" r="2.6" fill="#fff" />
            </g>
            <path d="M48 81c4 4.5 20 4.5 24 0" fill="none" stroke={LIME} strokeWidth="3" strokeLinecap="round" />
          </g>

          {/* Wrong password: crossed eyes, frown */}
          <g className="face-alt x-eyes" fill="none" stroke="#ff5d5d" strokeWidth="3.4" strokeLinecap="round">
            <path d="M39 54l12 12M51 54L39 66M69 54l12 12M81 54L69 66" />
            <path d="M49 86c4-4.5 18-4.5 22 0" />
          </g>

          {/* Locked out: asleep */}
          <g className="face-alt sleep-eyes" fill="none" stroke={LIME} strokeWidth="3.4" strokeLinecap="round">
            <path d="M37 61c4 4 12 4 16 0M67 61c4 4 12 4 16 0" />
            <path d="M54 83h12" />
          </g>

          {/* Signed in: happy */}
          <g className="face-alt happy-eyes" fill="none" stroke={LIME} strokeWidth="3.4" strokeLinecap="round">
            <path d="M37 63c3-7 13-7 16 0M67 63c3-7 13-7 16 0" />
            <path d="M45 78c5 9 25 9 30 0" fill={LIME} fillOpacity="0.25" />
          </g>

          <text className="zz" x="94" y="34" fill={LIME} fontSize="12" fontWeight="700">z</text>
          <text className="zz two" x="100" y="26" fill={LIME} fontSize="9" fontWeight="700">z</text>
        </g>

        {/* Hands that come up to cover the eyes */}
        <g clipPath="url(#wa-hand-clip)">
          <g className="hand l">
            <rect x="28" y="47" width="34" height="27" rx="13.5" fill="#cdf58a" stroke={LIME} strokeWidth="2.5" />
            <path d="M38 52v7M45 51v8M52 52v7" stroke="#7ea83a" strokeWidth="2" strokeLinecap="round" />
          </g>
          <g className="hand r">
            <rect x="58" y="47" width="34" height="27" rx="13.5" fill="#cdf58a" stroke={LIME} strokeWidth="2.5" />
            <path d="M68 52v7M75 51v8M82 52v7" stroke="#7ea83a" strokeWidth="2" strokeLinecap="round" />
          </g>
        </g>
      </g>
    </svg>
  );
}
