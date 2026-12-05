import { useId } from 'react';

/**
 * Generated flacon illustration — used whenever a product has no photo.
 * `accent` colours the liquid; `label` prints the fragrance name on the bottle.
 */
export default function BottleArt({ accent = '#C5A059', label = '', ml, className = '', dark = false }) {
  const uid = useId().replace(/:/g, '');
  const bg = dark ? '#1C1B1A' : '#F3EDE2';
  const bg2 = dark ? '#121110' : '#E8DFCE';

  return (
    <svg viewBox="0 0 400 480" className={`h-full w-full ${className}`} role="img" aria-label={label ? `${label} bottle` : 'Perfume bottle'} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={bg} />
          <stop offset="1" stopColor={bg2} />
        </linearGradient>
        <linearGradient id={`liq-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={accent} stopOpacity="0.95" />
          <stop offset="1" stopColor={accent} stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id={`glass-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0.08" />
          <stop offset="1" stopColor="#000" stopOpacity="0.12" />
        </linearGradient>
        <radialGradient id={`glow-${uid}`} cx="0.5" cy="0.55" r="0.55">
          <stop offset="0" stopColor={accent} stopOpacity="0.28" />
          <stop offset="1" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="400" height="480" fill={`url(#bg-${uid})`} />
      <ellipse cx="200" cy="270" rx="190" ry="190" fill={`url(#glow-${uid})`} />
      <ellipse cx="200" cy="418" rx="105" ry="12" fill="#000" opacity={dark ? 0.5 : 0.12} />

      {/* cap */}
      <rect x="170" y="62" width="60" height="62" rx="6" fill="#C5A059" />
      <rect x="170" y="62" width="60" height="62" rx="6" fill={`url(#glass-${uid})`} />
      <rect x="170" y="116" width="60" height="8" fill="#A68341" />
      {/* neck */}
      <rect x="182" y="124" width="36" height="22" fill="#B9923F" />
      {/* body */}
      <rect x="112" y="146" width="176" height="262" rx="18" fill="#fff" opacity={dark ? 0.1 : 0.55} stroke="#C5A059" strokeOpacity="0.55" strokeWidth="1.5" />
      {/* liquid */}
      <rect x="122" y="196" width="156" height="202" rx="12" fill={`url(#liq-${uid})`} />
      <rect x="112" y="146" width="176" height="262" rx="18" fill={`url(#glass-${uid})`} />
      {/* highlight */}
      <rect x="128" y="160" width="10" height="232" rx="5" fill="#fff" opacity="0.5" />

      {/* label */}
      <rect x="146" y="240" width="108" height="92" rx="4" fill="#FDFBF7" opacity="0.94" />
      <rect x="150" y="244" width="100" height="84" rx="2" fill="none" stroke="#C5A059" strokeWidth="0.8" />
      <text x="200" y="272" textAnchor="middle" fontFamily="Georgia, serif" fontSize="11" letterSpacing="3" fill="#121110">AURELIA</text>
      <line x1="180" y1="280" x2="220" y2="280" stroke="#C5A059" strokeWidth="0.8" />
      <text x="200" y="299" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize={label.length > 14 ? 9 : 11} fill="#121110">
        {label.length > 20 ? `${label.slice(0, 19)}…` : label}
      </text>
      {ml ? (
        <text x="200" y="320" textAnchor="middle" fontFamily="sans-serif" fontSize="7" letterSpacing="2" fill="#856732">{ml} ML</text>
      ) : null}
    </svg>
  );
}
