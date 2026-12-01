import { RESIDUE_COLOR } from '../utils/residue'

// Ilustrações dos tipos de resíduo (RN06). Grade 32×32, cores sólidas em duas camadas.
const LEAF = '#2F8A45'
const LIGHT = 'rgba(255,255,255,.55)'

const GLYPHS = {
  FRUTAS: (
    <>
      <path d="M16 9.5c6 0 10 4.2 10 9.6 0 5.4-4.4 9.4-10 9.4S6 24.5 6 19.1C6 13.7 10 9.5 16 9.5Z" fill="var(--residue)" />
      <path d="M10.3 17.2c.6-2.2 2.3-3.8 4.4-4.3" stroke={LIGHT} strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M16 10V6.8" stroke="#6B4A2B" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M16.6 7.4c2-2.6 5.4-3.4 8.2-2.1-1.6 2.9-5 4-8.2 2.1Z" fill={LEAF} />
    </>
  ),
  VERDURAS_LEGUMES: (
    <>
      <path d="M16 28c-6 0-10.2-3.9-10.2-9 0-3 1.4-5.2 3.4-6.6C9.9 8 12.7 5 16 5s6.1 3 6.8 7.4c2 1.4 3.4 3.6 3.4 6.6 0 5.1-4.2 9-10.2 9Z" fill="var(--residue)" />
      <path d="M16 27.5V13.5M16 19.5l-4.2-4.2M16 23l5-5" stroke={LIGHT} strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </>
  ),
  CASCAS_FOLHAS: (
    <>
      <path d="M6.5 26C5.6 15.6 11.8 7.2 26.5 6c1 13.6-6.6 20.8-20 20Z" fill="var(--residue)" />
      <path d="M7.5 25 20.5 12M12.2 20.3l-.6-4.8M16 16.5l4.6.4" stroke="rgba(80,52,10,.45)" strokeWidth="1.7" strokeLinecap="round" fill="none" />
    </>
  ),
  PODA: (
    <>
      <path d="M5.5 26.5C11 21 17.5 15.5 26 7" stroke="var(--residue)" strokeWidth="3.2" strokeLinecap="round" fill="none" />
      <path d="M14.8 18.4c-.6-3 .3-5.6 2.6-7.6" stroke="var(--residue)" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <path d="M17.6 10.6c.6-3.2 3-5 6.2-5-.4 3.1-2.8 5-6.2 5Z" fill={LEAF} />
      <path d="M20.5 15.2c3-1.4 5.9-.8 7.8 1.4-2.8 1.5-5.8 1-7.8-1.4Z" fill={LEAF} />
      <path d="M9.3 21.6c-3.1-.6-5-2.8-5.2-5.8 3 .3 5 2.4 5.2 5.8Z" fill={LEAF} />
    </>
  ),
  OUTROS: (
    <>
      <path d="M4.5 26.5c1.8-4.6 6.3-7 11.5-7s9.7 2.4 11.5 7h-23Z" fill="var(--residue)" />
      <path d="M16 20v-6.5" stroke={LEAF} strokeWidth="2" strokeLinecap="round" />
      <path d="M16 14.5c-.8-3.6-3.8-5.6-7.6-5.2.1 3.6 3.2 5.8 7.6 5.2Z" fill={LEAF} />
      <path d="M16 13.2c.9-3.9 4.1-6 8.2-5.5-.2 3.8-3.6 6.1-8.2 5.5Z" fill={LEAF} />
      <circle cx="10.5" cy="24" r="1" fill={LIGHT} />
      <circle cx="20" cy="23.2" r="1" fill={LIGHT} />
    </>
  ),
}

export default function ResidueIcon({ tipo, size = 32, className }) {
  const glyph = GLYPHS[tipo] || GLYPHS.OUTROS
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
      style={{ '--residue': RESIDUE_COLOR[tipo] || RESIDUE_COLOR.OUTROS }}
    >
      {glyph}
    </svg>
  )
}

export function ResidueBadge({ tipo, size = 48 }) {
  return (
    <span
      className="residue-badge"
      style={{ '--residue': RESIDUE_COLOR[tipo] || RESIDUE_COLOR.OUTROS, width: size, height: size }}
    >
      <ResidueIcon tipo={tipo} size={Math.round(size * 0.68)} />
    </span>
  )
}
