// OBA International Ltd brand mark — inline SVG so it stays crisp at any size
// and needs no external asset. Replace with the official artwork when supplied.
export default function Logo({ className = 'h-11 w-auto', variant = 'default' }) {
  const wordmark = variant === 'light' ? '#FFFFFF' : '#0A2B57';
  const sub = variant === 'light' ? 'rgba(255,255,255,0.85)' : '#0A2B57';

  return (
    <svg
      viewBox="0 0 252 64"
      className={className}
      role="img"
      aria-label="OBA International Ltd"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="obaGlobe" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4E9BE0" />
          <stop offset="45%" stopColor="#1B62A8" />
          <stop offset="100%" stopColor="#0B3A6E" />
        </linearGradient>
        <linearGradient id="obaSwoosh" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#FF8500" />
          <stop offset="100%" stopColor="#FFB25C" />
        </linearGradient>
      </defs>

      {/* orange swoosh arcing up over the wordmark */}
      <path
        d="M2 50C6 25 24 8 55 3c5-1 8 1 7 3-1 2-5 3-9 4C31 15 14 31 10 52c-1 4-8 2-8-2Z"
        fill="url(#obaSwoosh)"
      />

      {/* OBA wordmark */}
      <text
        x="18"
        y="47"
        fill={wordmark}
        fontFamily="Sora, Inter, system-ui, sans-serif"
        fontSize="42"
        fontWeight="800"
        letterSpacing="-2"
      >
        OBA
      </text>

      {/* International Ltd */}
      <text
        x="21"
        y="61"
        fill={sub}
        fontFamily="Sora, Inter, system-ui, sans-serif"
        fontSize="11"
        fontWeight="600"
        letterSpacing="0.2"
      >
        International Ltd
      </text>

      {/* globe */}
      <g transform="translate(168 4)">
        <circle cx="30" cy="30" r="29" fill="url(#obaGlobe)" />
        <g fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1.6">
          <ellipse cx="30" cy="30" rx="29" ry="29" />
          <ellipse cx="30" cy="30" rx="29" ry="12" />
          <path d="M30 1v58M1 30h58" />
          <ellipse cx="30" cy="30" rx="13" ry="29" />
        </g>
        <g fill="#EAF3FF">
          <path d="M12 17c4-4 11-4 13 0 2 3-1 7-6 7-5 0-9-3-7-7Z" />
          <path d="M31 8c5-2 12 0 12 4 0 3-4 5-8 4-4 0-7-2-7-4 0-2 1-3 3-4Z" opacity="0.92" />
          <path d="M31 31c6-3 14-1 14 4 0 4-5 8-11 7-5-1-9-4-8-7 1-2 2-3 5-4Z" />
          <path d="M9 35c4-2 8 1 8 5s-4 6-8 5c-3-1-4-3-4-5s1-4 4-5Z" opacity="0.85" />
        </g>
      </g>
    </svg>
  );
}
