export default function Logo({ compact = false, className = '' }) {
  return (
    <span className={`logo ${className}`.trim()}>
      <svg className="logo-mark" viewBox="0 0 40 40" aria-hidden="true">
        <rect width="40" height="40" rx="12" className="logo-tile" />
        <path
          d="M29.8 9.5c-8.6.5-14.9 4.4-16.4 11.1-.9 4 1.8 7.4 5.8 7.1 8.3-.6 12.3-9.8 10.6-18.2Z"
          fill="#dbe9bb"
        />
        <path
          d="M10.6 31.5c1.6-7.8 6.2-13.3 13.6-17.1"
          fill="none"
          stroke="#1c4a31"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      {!compact && <span className="logo-word">ReVerde</span>}
    </span>
  )
}
