import { useState } from 'react';
import type { Product } from '../types/commerce';

interface ProductArtProps {
  product: Product;
  className?: string;
}

function CulinarySVG({ product }: { product: Product }) {
  const accent = product.accentHex || '#E0A12B';
  switch (product.visualType) {
    case 'laddu-gold':
    case 'laddu-boondi':
    case 'laddu-dryfruit':
    case 'laddu-sesame':
    case 'laddu-murmura':
    case 'laddu-ragi':
    case 'sunnundalu':
      return (
        <svg viewBox="0 0 80 80" className="w-14 h-14 drop-shadow-md" aria-hidden="true">
          <circle cx="40" cy="42" r="24" fill={accent} />
          <circle cx="33" cy="34" r="6" fill="rgba(255,248,235,0.28)" />
          <ellipse cx="46" cy="36" rx="3.2" ry="1.8" transform="rotate(-25 46 36)" fill="#667447" />
          <ellipse cx="34" cy="48" rx="3" ry="1.6" transform="rotate(20 34 48)" fill="#FFF0D1" />
          <circle cx="44" cy="47" r="2.1" fill="#65151D" opacity="0.45" />
        </svg>
      );
    case 'muruku-spiral':
    case 'muruku-ribbon':
      return (
        <svg viewBox="0 0 80 80" className="w-14 h-14 drop-shadow-md" aria-hidden="true">
          <path
            d="M40 40 m-2,0 a2,2 0 1,0 4,0 a5,5 0 1,0 -10,0 a9,9 0 1,0 18,0 a13,13 0 1,0 -26,0 a17,17 0 1,0 34,0"
            fill="none"
            stroke={accent}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'chegodilu':
      return (
        <svg viewBox="0 0 80 80" className="w-14 h-14 drop-shadow-md" aria-hidden="true">
          <circle cx="32" cy="40" r="14" fill="none" stroke={accent} strokeWidth="6" />
          <circle cx="48" cy="42" r="13" fill="none" stroke="#D98A32" strokeWidth="5.5" />
        </svg>
      );
    case 'podi-red':
    case 'podi-gold':
    case 'podi-green':
    case 'podi-dark':
      return (
        <svg viewBox="0 0 80 80" className="w-14 h-14 drop-shadow-md" aria-hidden="true">
          <path d="M22 44 Q40 20 58 44 Z" fill={accent} />
          <path d="M16 44 Q18 62 40 62 Q62 62 64 44 Z" fill="#FFF0D1" stroke="#981B27" strokeWidth="2.5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 80 80" className="w-14 h-14 drop-shadow-md" aria-hidden="true">
          <rect x="20" y="24" width="40" height="34" rx="6" fill={accent} />
          <rect x="20" y="34" width="40" height="8" fill="#981B27" />
          <circle cx="40" cy="38" r="5" fill="#FFC83D" />
        </svg>
      );
  }
}

export function ProductArt({ product, className = '' }: ProductArtProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`relative overflow-hidden bg-[#FFF0D1] ${className}`}
      style={{
        backgroundImage: `radial-gradient(circle at 75% 25%, ${product.accentHex}24, transparent 60%)`,
      }}
    >
      {!imgError && product.images[0] ? (
        <img
          src={product.images[0]}
          alt={product.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-[#FFF0D1] to-[#F7DFB3]">
          <CulinarySVG product={product} />
          <span className="mt-2 font-display text-lg font-semibold text-[#981B27] text-center">
            {product.name}
          </span>
        </div>
      )}

      {/* Subtle artisan medallion emblem in corner for immediate visual identity */}
      <div className="pointer-events-none absolute bottom-2.5 right-2.5 w-11 h-11 rounded-full bg-[#FFF8EB]/92 border border-[#B98750]/40 shadow-sm flex items-center justify-center">
        <div className="scale-[0.58]">
          <CulinarySVG product={product} />
        </div>
      </div>
    </div>
  );
}
