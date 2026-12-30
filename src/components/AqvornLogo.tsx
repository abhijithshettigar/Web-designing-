interface AqvornLogoProps {
  className?: string;
  glow?: boolean;
}

export function AqvornLogo({ className = 'w-8 h-8', glow = false }: AqvornLogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="aqvornMarkGrad" x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#67e8f9" />
          <stop offset="50%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
        {glow && (
          <filter id="aqvornLogoGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        )}
      </defs>
      <g filter={glow ? 'url(#aqvornLogoGlow)' : undefined}>
        <path
          d="M32 6L9 54H19.4L26.2 39.2H37.8L44.6 54H55L32 6ZM29.3 31.6L32 25.4L34.7 31.6H29.3Z"
          fill="url(#aqvornMarkGrad)"
        />
        <path
          d="M15 44.5H49"
          stroke="#e0f2fe"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path
          d="M27.5 15.5L32 6L36.5 15.5"
          stroke="#bae6fd"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.85"
        />
        <rect x="29.5" y="42" width="5" height="5" transform="rotate(45 32 44.5)" fill="#04070f" stroke="#67e8f9" strokeWidth="1.4" />
      </g>
    </svg>
  );
}
