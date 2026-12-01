export function LogoMark({ size = 40, animated = false }) {
  return (
    <svg
      className={animated ? 'logo-mark is-animated' : 'logo-mark'}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="48" height="48" rx="14" fill="var(--brand)" />
      <path
        className="logo-loop"
        d="M14.5 30.5a11 11 0 1 0 3.2-14.7"
        fill="none"
        stroke="rgba(255,255,255,.38)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path className="logo-arrow" d="m13.6 11.6 4.1 4.2-4.6 3.4" fill="none" stroke="rgba(255,255,255,.38)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path className="logo-stem" d="M24 34V24.5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <path className="logo-leaf-l" d="M24 25.5c0-4.6-3.2-7.4-8.2-7.4 0 4.8 3.2 7.4 8.2 7.4Z" fill="#fff" />
      <path className="logo-leaf-r" d="M24 23.5c0-5.2 3.4-8.4 9.2-8.4 0 5.4-3.6 8.4-9.2 8.4Z" fill="var(--accent)" />
    </svg>
  )
}

export default function Logo({ size = 32 }) {
  return (
    <span className="logo">
      <LogoMark size={size} />
      <span className="logo-word">ReVerde</span>
    </span>
  )
}
