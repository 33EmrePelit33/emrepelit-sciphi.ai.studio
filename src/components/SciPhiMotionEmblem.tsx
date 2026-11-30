import React from 'react';

export type SciPhiMotionVariant = 'hero-orbital' | 'sciphi-clone' | 'holo-kapu' | 'harmonic-divider';

interface SciPhiMotionEmblemProps {
  variant: SciPhiMotionVariant;
  className?: string;
}

/**
 * Self-hosted, 100% GPU-composited (transform / opacity / stroke-dashoffset) scientific & editorial SVG animations.
 * KVKK (6698) & EU GDPR (2016/679) Privacy-by-Design:
 * - Zero third-party animation CDNs (no external IP leakage).
 * - Zero cursor/scroll tracking or behavioral fingerprinting.
 * - Automatically pauses under prefers-reduced-motion: reduce or .sciphi-reduced-motion.
 */
export const SciPhiMotionEmblem: React.FC<SciPhiMotionEmblemProps> = ({ variant, className = '' }) => {
  if (variant === 'hero-orbital') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none select-none overflow-hidden ${className}`}
      >
        <svg
          viewBox="0 0 360 220"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          {/* Subtle scientific coordinate axes */}
          <line x1="16" y1="110" x2="344" y2="110" stroke="currentColor" strokeOpacity="0.14" strokeWidth="0.75" strokeDasharray="3 5" />
          <line x1="180" y1="16" x2="180" y2="204" stroke="currentColor" strokeOpacity="0.14" strokeWidth="0.75" strokeDasharray="3 5" />

          {/* Harmonic quantum wavefunction interference curve */}
          <path
            d="M 18 110 C 52 54, 86 54, 120 110 C 154 166, 188 166, 222 110 C 256 54, 290 54, 342 110"
            stroke="#1E3A8A"
            strokeOpacity="0.24"
            strokeWidth="1.25"
            className="sciphi-wave-stroke"
          />
          <path
            d="M 18 110 C 52 152, 86 152, 120 110 C 154 68, 188 68, 222 110 C 256 152, 290 152, 342 110"
            stroke="#B45309"
            strokeOpacity="0.22"
            strokeWidth="1.1"
            className="sciphi-wave-stroke-reverse"
          />

          {/* Outer calibrated phase ring */}
          <g className="sciphi-orbit-slow" style={{ transformOrigin: '180px 110px' }}>
            <circle
              cx="180"
              cy="110"
              r="76"
              stroke="#1E3A8A"
              strokeOpacity="0.22"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
            <circle cx="256" cy="110" r="3" fill="#1E3A8A" fillOpacity="0.65" />
            <circle cx="104" cy="110" r="2.2" fill="#B45309" fillOpacity="0.6" />
          </g>

          {/* Inclined quantum orbital ellipse 1 */}
          <g transform="rotate(-24 180 110)">
            <ellipse
              cx="180"
              cy="110"
              rx="98"
              ry="34"
              stroke="#1E3A8A"
              strokeOpacity="0.3"
              strokeWidth="1.15"
              className="sciphi-dash-flow"
            />
          </g>

          {/* Inclined quantum orbital ellipse 2 */}
          <g transform="rotate(24 180 110)">
            <ellipse
              cx="180"
              cy="110"
              rx="98"
              ry="34"
              stroke="#B45309"
              strokeOpacity="0.28"
              strokeWidth="1.1"
              className="sciphi-dash-flow-reverse"
            />
          </g>

          {/* Inner counter-rotating orbital node */}
          <g className="sciphi-orbit-reverse" style={{ transformOrigin: '180px 110px' }}>
            <circle
              cx="180"
              cy="110"
              r="42"
              stroke="#1E3A8A"
              strokeOpacity="0.25"
              strokeWidth="0.9"
            />
            <circle cx="180" cy="68" r="2.8" fill="#B45309" fillOpacity="0.75" />
          </g>

          {/* Golden-Phi (φ) scientific nucleus */}
          <g className="sciphi-holo-breathe" style={{ transformOrigin: '180px 110px' }}>
            <circle cx="180" cy="110" r="14" fill="#1E3A8A" fillOpacity="0.08" stroke="#1E3A8A" strokeOpacity="0.4" strokeWidth="1" />
            <text
              x="180"
              y="115"
              textAnchor="middle"
              fontFamily="Georgia, serif"
              fontStyle="italic"
              fontSize="16"
              fill="#1E3A8A"
              fillOpacity="0.78"
            >
              φ
            </text>
          </g>
        </svg>
      </div>
    );
  }

  if (variant === 'sciphi-clone') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none select-none shrink-0 ${className}`}
      >
        <svg viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          {/* Hybrid CPU-QPU Cognitive Lattice */}
          <rect x="6" y="6" width="76" height="76" rx="4" stroke="#1E3A8A" strokeOpacity="0.2" strokeWidth="1" />
          <path
            d="M 18 26 L 44 44 L 70 26 M 18 62 L 44 44 L 70 62 M 44 16 L 44 72"
            stroke="#1E3A8A"
            strokeOpacity="0.38"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            className="sciphi-dash-flow"
          />
          <g className="sciphi-orbit-slow" style={{ transformOrigin: '44px 44px' }}>
            <circle cx="44" cy="44" r="22" stroke="#B45309" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="3 5" />
            <circle cx="66" cy="44" r="2.5" fill="#B45309" />
          </g>
          <g className="sciphi-holo-breathe" style={{ transformOrigin: '44px 44px' }}>
            <circle cx="44" cy="44" r="10" fill="#1E3A8A" fillOpacity="0.12" stroke="#1E3A8A" strokeWidth="1.3" />
            <circle cx="44" cy="44" r="3.2" fill="#1E3A8A" />
          </g>
          {/* Classical cognitive anchor vertices */}
          <circle cx="18" cy="26" r="2.5" fill="#1E3A8A" fillOpacity="0.7" />
          <circle cx="70" cy="26" r="2.5" fill="#1E3A8A" fillOpacity="0.7" />
          <circle cx="18" cy="62" r="2.5" fill="#1E3A8A" fillOpacity="0.7" />
          <circle cx="70" cy="62" r="2.5" fill="#1E3A8A" fillOpacity="0.7" />
        </svg>
      </div>
    );
  }

  if (variant === 'holo-kapu') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none select-none shrink-0 ${className}`}
      >
        <svg viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          {/* Holographic Aperture & Phase-Locked Interference */}
          <rect x="6" y="6" width="76" height="76" rx="4" stroke="#0F766E" strokeOpacity="0.22" strokeWidth="1" />
          <g className="sciphi-holo-breathe" style={{ transformOrigin: '44px 44px' }}>
            <circle cx="44" cy="44" r="28" stroke="#0F766E" strokeOpacity="0.32" strokeWidth="1" />
            <circle cx="44" cy="44" r="19" stroke="#1E3A8A" strokeOpacity="0.45" strokeWidth="1.2" />
          </g>
          <g className="sciphi-orbit-reverse" style={{ transformOrigin: '44px 44px' }}>
            <ellipse cx="44" cy="44" rx="28" ry="11" stroke="#B45309" strokeOpacity="0.52" strokeWidth="1.15" strokeDasharray="5 4" />
            <circle cx="72" cy="44" r="2.4" fill="#0F766E" />
          </g>
          <line x1="16" y1="44" x2="72" y2="44" stroke="#0F766E" strokeOpacity="0.32" strokeWidth="1" strokeDasharray="3 3" className="sciphi-dash-flow" />
          <circle cx="44" cy="44" r="4" fill="#0F766E" fillOpacity="0.85" />
        </svg>
      </div>
    );
  }

  // variant === 'harmonic-divider'
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none w-full overflow-hidden py-1 ${className}`}
    >
      <svg
        viewBox="0 0 1200 24"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-4 text-stone-400"
      >
        <line x1="0" y1="12" x2="1200" y2="12" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
        <path
          d="M 0 12 Q 75 2, 150 12 T 300 12 T 450 12 T 600 12 T 750 12 T 900 12 T 1050 12 T 1200 12"
          stroke="#1E3A8A"
          strokeOpacity="0.32"
          strokeWidth="1.25"
          strokeDasharray="10 8"
          className="sciphi-dash-flow"
        />
        <circle cx="600" cy="12" r="3" fill="#B45309" fillOpacity="0.65" />
      </svg>
    </div>
  );
};
