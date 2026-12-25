interface AdvayaMarkProps {
  className?: string;
  /** 'poster' = solid crimson outline on cream (matches official poster), 'cream' = light stroke for crimson cards, 'teal' = gradient inspired by the original logo mark */
  variant?: 'poster' | 'cream' | 'teal';
}

/**
 * Vector emblem modeled faithfully after the official ADVAYA hexagonal ribbon 'a' mark.
 */
export function AdvayaMark({ className = 'w-12 h-12', variant = 'poster' }: AdvayaMarkProps) {
  const strokeColor =
    variant === 'cream' ? '#FDF3DD' : variant === 'poster' ? '#6B0F0E' : 'url(#advayaTealGrad)';
  const fillColor = variant === 'cream' ? 'rgba(253,243,221,0.08)' : '#FDF3DD';

  return (
    <svg
      viewBox="0 0 120 132"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="ADVAYA official symbol"
      role="img"
    >
      <defs>
        <linearGradient id="advayaTealGrad" x1="20" y1="8" x2="96" y2="124" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#009E9D" />
          <stop offset="52%" stopColor="#007E9E" />
          <stop offset="100%" stopColor="#1B4D9E" />
        </linearGradient>
      </defs>
      {variant === 'teal' ? (
        <g>
          {/* Lower folded hexagon ribbon body */}
          <path
            d="M22 92 L22 103 L58 124 C60 125 63 125 65 124 L98 105 C101 103 103 100 103 96 L103 38 L78 52 L78 88 L59 99 L42 89 L22 92 Z"
            fill="url(#advayaTealGrad)"
          />
          {/* Top folded hexagon cap */}
          <path
            d="M22 36 L58 14 C60 13 63 13 65 14 L98 33 C101 35 103 38 103 42 L78 56 L58 44 L44 52 L22 36 Z"
            fill="url(#advayaTealGrad)"
          />
          {/* Diagonal central wrapping ribbon */}
          <path
            d="M19 88 C19 83 22 78 27 75 L103 34 L103 55 C103 59 101 63 97 65 L23 106 L19 103 Z"
            fill="url(#advayaTealGrad)"
            stroke="#FFF8F0"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </g>
      ) : (
        <g stroke={strokeColor} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round">
          {/* Outer hexagonal folded 'a' ribbon matching the official poster */}
          <path
            d="M26 37 L60 17 L94 37 L94 95 L60 115 L26 95 L26 78 L94 42"
            fill={fillColor}
          />
          <path d="M26 37 L44 47 L60 38 L78 48" fill="none" />
          <path d="M94 59 L26 95" fill="none" />
          <path d="M44 96 L60 105 L78 94 L78 68" fill="none" />
        </g>
      )}
    </svg>
  );
}
