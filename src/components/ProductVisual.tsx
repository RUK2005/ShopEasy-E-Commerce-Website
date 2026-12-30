import { useState } from 'react';
import { isSafeExternalImageUrl } from '../lib/validation.ts';

interface ProductVisualProps {
  imageKey: string;
  alt: string;
  className?: string;
  compact?: boolean;
}

function PresetIllustration({ preset }: { preset: string }) {
  switch (preset) {
    case 'preset:tv':
      return (
        <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="tvScreen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1f2968" />
              <stop offset="40%" stopColor="#3c6ee8" />
              <stop offset="72%" stopColor="#a6d4ff" />
              <stop offset="100%" stopColor="#101a4a" />
            </linearGradient>
            <radialGradient id="tvGlow" cx="62%" cy="48%" r="48%">
              <stop offset="0%" stopColor="#fff7d6" stopOpacity="0.9" />
              <stop offset="45%" stopColor="#d99cff" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#1e2a63" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect x="26" y="20" width="188" height="110" rx="5" fill="#141821" />
          <rect x="31" y="25" width="178" height="100" rx="2" fill="url(#tvScreen)" />
          <rect x="31" y="25" width="178" height="100" rx="2" fill="url(#tvGlow)" />
          <path d="M31 94 C78 60, 126 116, 209 62 L209 125 L31 125 Z" fill="#111a4f" opacity="0.45" />
          <path d="M31 54 C96 34, 140 82, 209 42" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="3" fill="none" />
          <text x="38" y="39" fill="#ffffff" fontSize="9" fontWeight="700" fontFamily="sans-serif" letterSpacing="1.2">OLED</text>
          <text x="166" y="39" fill="#ffffff" fontSize="7" fontWeight="600" fontFamily="sans-serif" opacity="0.9">4K HDR</text>
          <rect x="74" y="130" width="6" height="9" fill="#2c3342" />
          <rect x="160" y="130" width="6" height="9" fill="#2c3342" />
          <rect x="64" y="138" width="26" height="3" rx="1.5" fill="#1f2430" />
          <rect x="150" y="138" width="26" height="3" rx="1.5" fill="#1f2430" />
        </svg>
      );
    case 'preset:watch':
      return (
        <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="strapGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#d8b4a6" />
              <stop offset="50%" stopColor="#edd1c5" />
              <stop offset="100%" stopColor="#c99f90" />
            </linearGradient>
            <linearGradient id="watchBezel" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f3d8cc" />
              <stop offset="100%" stopColor="#b88d7c" />
            </linearGradient>
          </defs>
          <rect x="98" y="12" width="44" height="136" rx="10" fill="url(#strapGrad)" />
          <circle cx="120" cy="28" r="3" fill="#be9687" />
          <circle cx="120" cy="132" r="3" fill="#be9687" />
          <rect x="150" y="72" width="6" height="16" rx="2" fill="#a87f6f" />
          <rect x="86" y="42" width="68" height="76" rx="18" fill="url(#watchBezel)" />
          <rect x="91" y="47" width="58" height="66" rx="14" fill="#12141a" />
          <text x="120" y="77" textAnchor="middle" fill="#ff9f66" fontSize="22" fontWeight="800" fontFamily="sans-serif">10</text>
          <text x="120" y="99" textAnchor="middle" fill="#ffffff" fontSize="22" fontWeight="800" fontFamily="sans-serif">10</text>
          <rect x="104" y="106" width="32" height="2" rx="1" fill="#efa231" opacity="0.85" />
        </svg>
      );
    case 'preset:phone-slate':
      return (
        <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="slateBack" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#4f5f75" />
              <stop offset="100%" stopColor="#263140" />
            </linearGradient>
          </defs>
          <rect x="64" y="18" width="56" height="124" rx="10" fill="url(#slateBack)" stroke="#687a92" strokeWidth="1.5" />
          <rect x="70" y="25" width="24" height="36" rx="7" fill="#1a222d" />
          <circle cx="82" cy="36" r="6" fill="#0d1118" stroke="#64748b" strokeWidth="1.5" />
          <circle cx="82" cy="51" r="6" fill="#0d1118" stroke="#64748b" strokeWidth="1.5" />
          <circle cx="99" cy="34" r="2.2" fill="#e5edf7" opacity="0.8" />
          <rect x="126" y="18" width="56" height="124" rx="10" fill="#18202c" />
          <rect x="130" y="22" width="48" height="116" rx="7" fill="#233754" />
          <circle cx="154" cy="28" r="2" fill="#0d1118" />
          <rect x="137" y="42" width="34" height="5" rx="2.5" fill="#7dd3fc" opacity="0.7" />
          <rect x="137" y="54" width="26" height="4" rx="2" fill="#e2e8f0" opacity="0.5" />
          <rect x="137" y="72" width="34" height="34" rx="6" fill="#3b82f6" opacity="0.28" />
        </svg>
      );
    case 'preset:phone-violet':
      return (
        <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="violetFront" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="55%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#312e81" />
            </linearGradient>
            <linearGradient id="champagneBack" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#d8d1c5" />
              <stop offset="100%" stopColor="#9f968a" />
            </linearGradient>
          </defs>
          <rect x="64" y="18" width="58" height="124" rx="9" fill="#161822" />
          <rect x="68" y="22" width="50" height="116" rx="6" fill="url(#violetFront)" />
          <circle cx="93" cy="28" r="2" fill="#11131b" />
          <path d="M68 106 C92 78, 102 126, 118 88 L118 138 L68 138 Z" fill="#f5d0fe" opacity="0.28" />
          <rect x="116" y="18" width="58" height="124" rx="9" fill="url(#champagneBack)" stroke="#b5ada0" strokeWidth="1.5" />
          <rect x="122" y="25" width="26" height="28" rx="6" fill="#6f6960" opacity="0.55" />
          <circle cx="130" cy="33" r="4.5" fill="#1f2430" />
          <circle cx="141" cy="33" r="4.5" fill="#1f2430" />
          <circle cx="130" cy="45" r="3.5" fill="#2c3342" />
        </svg>
      );
    case 'preset:phone-copper':
      return (
        <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="copperGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f08f4f" />
              <stop offset="50%" stopColor="#c9652d" />
              <stop offset="100%" stopColor="#8a3e19" />
            </linearGradient>
          </defs>
          <rect x="66" y="18" width="56" height="124" rx="11" fill="url(#copperGrad)" />
          <rect x="72" y="24" width="44" height="28" rx="8" fill="#a84e22" />
          <circle cx="84" cy="34" r="5" fill="#171717" stroke="#e59e6d" strokeWidth="1.2" />
          <circle cx="84" cy="45" r="5" fill="#171717" stroke="#e59e6d" strokeWidth="1.2" />
          <circle cx="101" cy="39" r="5" fill="#171717" stroke="#e59e6d" strokeWidth="1.2" />
          <rect x="128" y="18" width="56" height="124" rx="11" fill="#18181b" />
          <rect x="132" y="22" width="48" height="116" rx="8" fill="#261712" />
          <rect x="148" y="26" width="16" height="4" rx="2" fill="#09090b" />
          <circle cx="156" cy="84" r="24" fill="#f08f4f" opacity="0.3" />
          <circle cx="156" cy="84" r="14" fill="#fb923c" opacity="0.4" />
        </svg>
      );
    case 'preset:laptop':
      return (
        <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="lapScreen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e3a8a" />
              <stop offset="55%" stopColor="#0f7b84" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <rect x="44" y="26" width="152" height="94" rx="7" fill="#1e2430" />
          <rect x="50" y="32" width="140" height="82" rx="3" fill="url(#lapScreen)" />
          <circle cx="120" cy="72" r="22" fill="#93c5fd" opacity="0.25" />
          <rect x="26" y="120" width="188" height="10" rx="5" fill="#cbd5e1" />
          <rect x="102" y="120" width="36" height="3.5" rx="1.75" fill="#94a3b8" />
        </svg>
      );
    case 'preset:speaker':
      return (
        <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
          <rect x="58" y="50" width="124" height="68" rx="34" fill="#232c3d" />
          <rect x="66" y="58" width="108" height="52" rx="26" fill="#2e3a52" />
          <circle cx="102" cy="84" r="16" fill="#161d29" stroke="#efa231" strokeWidth="2.5" />
          <circle cx="102" cy="84" r="6" fill="#3b4863" />
          <circle cx="142" cy="84" r="16" fill="#161d29" stroke="#efa231" strokeWidth="2.5" />
          <circle cx="142" cy="84" r="6" fill="#3b4863" />
          <rect x="108" y="46" width="24" height="5" rx="2.5" fill="#efa231" />
        </svg>
      );
    case 'preset:keyboard':
      return (
        <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
          <rect x="28" y="50" width="184" height="68" rx="8" fill="#1e2433" />
          {[0, 1, 2, 3].map((row) =>
            [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((col) => {
              if (row === 3 && col > 2 && col < 8) return null;
              const x = 38 + col * 15;
              const y = 60 + row * 13;
              return (
                <rect
                  key={`${row}-${col}`}
                  x={x}
                  y={y}
                  width="12"
                  height="9.5"
                  rx="2"
                  fill={col === 10 && row === 1 ? '#efa231' : '#e2e8f0'}
                />
              );
            }),
          )}
          <rect x="83" y="99" width="72" height="9.5" rx="2" fill="#e2e8f0" />
        </svg>
      );
    case 'preset:headphones':
      return (
        <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
          <path d="M74 92 C74 42, 166 42, 166 92" stroke="#1c2333" strokeWidth="11" fill="none" strokeLinecap="round" />
          <rect x="60" y="78" width="24" height="46" rx="12" fill="#1c2333" />
          <rect x="156" y="78" width="24" height="46" rx="12" fill="#1c2333" />
          <rect x="68" y="84" width="10" height="34" rx="5" fill="#efa231" opacity="0.9" />
          <rect x="162" y="84" width="10" height="34" rx="5" fill="#efa231" opacity="0.9" />
          <rect x="96" y="28" width="48" height="10" rx="5" fill="#334155" />
        </svg>
      );
    case 'preset:monitor':
    default:
      return (
        <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="monGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0f7b84" />
              <stop offset="50%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#1c2333" />
            </linearGradient>
          </defs>
          <rect x="36" y="20" width="168" height="98" rx="6" fill="#1c2333" />
          <rect x="42" y="26" width="156" height="86" rx="2" fill="url(#monGrad)" />
          <rect x="108" y="118" width="24" height="18" fill="#64748b" />
          <rect x="86" y="135" width="68" height="6" rx="3" fill="#334155" />
        </svg>
      );
  }
}

export function ProductVisual({ imageKey, alt, className = '', compact = false }: ProductVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const showExternalImage = isSafeExternalImageUrl(imageKey) && !imgFailed;

  return (
    <div
      className={`relative overflow-hidden bg-[#f4f5f7] flex items-center justify-center ${
        compact ? 'rounded-md' : 'rounded-xl'
      } ${className}`}
    >
      {showExternalImage ? (
        <img
          src={imageKey}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain p-2"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center p-2">
          <PresetIllustration preset={imageKey.startsWith('preset:') ? imageKey : 'preset:phone-slate'} />
        </div>
      )}
    </div>
  );
}
