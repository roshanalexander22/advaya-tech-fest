import type { ReactNode } from 'react';

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  /** Glow tint: 'teal' | 'crimson' | 'parchment' */
  tone?: 'teal' | 'crimson' | 'parchment';
  onClick?: () => void;
}

const TONE_MAP = {
  teal: {
    spot: 'rgba(0, 229, 238, 0.16)',
    border: 'rgba(0, 229, 238, 0.55)',
  },
  crimson: {
    spot: 'rgba(220, 38, 38, 0.2)',
    border: 'rgba(220, 38, 38, 0.6)',
  },
  parchment: {
    spot: 'rgba(244, 234, 213, 0.14)',
    border: 'rgba(244, 234, 213, 0.45)',
  },
};

export function SpotlightCard({
  children,
  className = '',
  tone = 'teal',
  onClick,
}: SpotlightCardProps) {
  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      onPointerMove={handleMove}
      onClick={onClick}
      style={
        {
          '--spot-color': TONE_MAP[tone].spot,
          '--spot-border': TONE_MAP[tone].border,
        } as React.CSSProperties
      }
      className={`spotlight-card ${className}`}
    >
      {children}
    </div>
  );
}
