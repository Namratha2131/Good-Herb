import type { ProductShape } from '../../data/products'

/** Illustrated pack until real packshots are supplied. */
export function ProductArt({ name, shape, className }: { name: string; shape: ProductShape; className?: string }) {
  if (shape === 'bottle') {
    return (
      <svg viewBox="0 0 110 190" className={className} aria-hidden="true">
        <ellipse cx="55" cy="184" rx="44" ry="5" fill="rgba(16,42,34,.12)" />
        <rect x="34" y="6" width="42" height="28" rx="5" fill="#102A22" />
        <rect x="40" y="32" width="30" height="14" fill="#7A4A22" />
        <rect x="12" y="44" width="86" height="136" rx="18" fill="#8B5A2B" />
        <rect x="12" y="84" width="86" height="64" fill="#183F32" />
        <text x="55" y="106" textAnchor="middle" fontFamily="Manrope" fontSize="6.5" fontWeight="700" letterSpacing="2" fill="#D8B48F">GOOD HERB</text>
        <text x="55" y="128" textAnchor="middle" fontFamily="Cormorant Garamond" fontSize="14" fontWeight="600" fill="#F5F0E5">{name}</text>
      </svg>
    )
  }
  if (shape === 'dropper') {
    return (
      <svg viewBox="0 0 90 200" className={className} aria-hidden="true">
        <ellipse cx="45" cy="194" rx="36" ry="5" fill="rgba(16,42,34,.12)" />
        <rect x="34" y="4" width="22" height="34" rx="10" fill="#102A22" />
        <rect x="28" y="36" width="34" height="16" rx="3" fill="#183F32" />
        <rect x="10" y="52" width="70" height="138" rx="16" fill="#9A6634" />
        <rect x="10" y="92" width="70" height="62" fill="#183F32" />
        <text x="45" y="112" textAnchor="middle" fontFamily="Manrope" fontSize="6" fontWeight="700" letterSpacing="1.6" fill="#D8B48F">GOOD HERB</text>
        <text x="45" y="134" textAnchor="middle" fontFamily="Cormorant Garamond" fontSize="12.5" fontWeight="600" fill="#F5F0E5">{name}</text>
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 132 170" className={className} aria-hidden="true">
      <ellipse cx="66" cy="164" rx="54" ry="5" fill="rgba(16,42,34,.12)" />
      <rect x="24" y="12" width="84" height="26" rx="6" fill="#F5F0E5" stroke="#d3c8b2" />
      <rect x="14" y="36" width="104" height="124" rx="16" fill="#FFFFFF" stroke="#d3c8b2" />
      <rect x="14" y="66" width="104" height="62" fill="#183F32" />
      <text x="66" y="88" textAnchor="middle" fontFamily="Manrope" fontSize="7" fontWeight="700" letterSpacing="2" fill="#D8B48F">GOOD HERB</text>
      <text x="66" y="110" textAnchor="middle" fontFamily="Cormorant Garamond" fontSize="15" fontWeight="600" fill="#F5F0E5">{name}</text>
    </svg>
  )
}
