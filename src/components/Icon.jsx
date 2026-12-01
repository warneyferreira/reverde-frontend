// Ícones de interface do ReVerde: grade 24×24, traço 1.8, pontas arredondadas.
const PATHS = {
  list: (
    <>
      <rect x="3.5" y="4.5" width="17" height="6" rx="2" />
      <rect x="3.5" y="13.5" width="17" height="6" rx="2" />
      <path d="M7 7.5h.01M7 16.5h.01M10.5 7.5h6M10.5 16.5h6" />
    </>
  ),
  crate: (
    <>
      <path d="M3.5 9.5h17v8.2a2.3 2.3 0 0 1-2.3 2.3H5.8a2.3 2.3 0 0 1-2.3-2.3V9.5Z" />
      <path d="M3.5 13.5h17M8 9.5v10.5M16 9.5v10.5" />
      <path d="M7 9.5c0-2.8 2.2-5 5-5s5 2.2 5 5" />
    </>
  ),
  inbox: (
    <>
      <path d="M4 13.5 6.3 6a2 2 0 0 1 1.9-1.5h7.6A2 2 0 0 1 17.7 6l2.3 7.5" />
      <path d="M4 13.5h4.5l1.2 2.2h4.6l1.2-2.2H20v4.2a2.3 2.3 0 0 1-2.3 2.3H6.3A2.3 2.3 0 0 1 4 17.7v-4.2Z" />
    </>
  ),
  map: (
    <>
      <path d="M9 4.5 3.8 6.6a.5.5 0 0 0-.3.5v12.2c0 .4.4.6.7.5L9 17.8l6 2.7 5.2-2.1a.5.5 0 0 0 .3-.5V5.7c0-.4-.4-.6-.7-.5L15 7.2 9 4.5Z" />
      <path d="M9 4.5v13.3M15 7.2v13.3" />
    </>
  ),
  truck: (
    <>
      <path d="M3 6.5h10.5v10H3zM13.5 9.5h3.8l3.2 3.4v3.6h-7" />
      <circle cx="7" cy="17.5" r="1.9" />
      <circle cx="17" cy="17.5" r="1.9" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8.5" r="3.6" />
      <path d="M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20h16" />
      <path d="M7 16.5v-5M12 16.5V6.5M17 16.5v-8" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  'chevron-left': <path d="m14.5 5.5-6.5 6.5 6.5 6.5" />,
  'chevron-right': <path d="m9.5 5.5 6.5 6.5-6.5 6.5" />,
  'chevron-down': <path d="m5.5 9.5 6.5 6.5 6.5-6.5" />,
  close: <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 7.8V12l2.8 1.8" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.4" />
    </>
  ),
  locate: (
    <>
      <circle cx="12" cy="12" r="6.5" />
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
      <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" />
    </>
  ),
  phone: (
    <path d="M8.2 4.5H5.6a1.2 1.2 0 0 0-1.2 1.3c.7 7.4 6.4 13.1 13.8 13.8a1.2 1.2 0 0 0 1.3-1.2v-2.6a1 1 0 0 0-.8-1l-3-.7a1 1 0 0 0-1 .3l-1.4 1.5a10.5 10.5 0 0 1-5-5l1.5-1.4a1 1 0 0 0 .3-1l-.7-3a1 1 0 0 0-1-.8Z" />
  ),
  message: (
    <>
      <path d="M4.5 19.5 5.6 16A7.6 7.6 0 1 1 8.3 18.5l-3.8 1Z" />
      <path d="M9 11h.01M12 11h.01M15 11h.01" />
    </>
  ),
  route: (
    <>
      <circle cx="6.5" cy="18" r="2" />
      <circle cx="17.5" cy="6" r="2" />
      <path d="M8.5 18h7a3 3 0 0 0 0-6h-7a3 3 0 0 1 0-6h7" />
    </>
  ),
  scale: (
    <>
      <path d="M5.5 20h13l-1.6-9.4a1.5 1.5 0 0 0-1.5-1.3H8.6a1.5 1.5 0 0 0-1.5 1.3L5.5 20Z" />
      <circle cx="12" cy="6" r="2.2" />
      <path d="M12 13.2v2.8" />
    </>
  ),
  calendar: (
    <>
      <rect x="4" y="5.5" width="16" height="14.5" rx="2.5" />
      <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
    </>
  ),
  edit: (
    <>
      <path d="M4.5 19.5h4l10-10a2.8 2.8 0 0 0-4-4l-10 10v4Z" />
      <path d="m13 7 4 4" />
    </>
  ),
  trash: (
    <>
      <path d="M4.5 7h15M10 4h4" />
      <path d="M6.5 7l.8 11.2a2 2 0 0 0 2 1.8h5.4a2 2 0 0 0 2-1.8L17.5 7" />
    </>
  ),
  logout: (
    <>
      <path d="M14 4.5H7.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H14" />
      <path d="M10.5 12h9M16.5 8.5 20 12l-3.5 3.5" />
    </>
  ),
  eye: (
    <>
      <path d="M2.8 12S6 5.8 12 5.8 21.2 12 21.2 12 18 18.2 12 18.2 2.8 12 2.8 12Z" />
      <circle cx="12" cy="12" r="2.8" />
    </>
  ),
  'eye-off': (
    <>
      <path d="M10 6c.6-.1 1.3-.2 2-.2 6 0 9.2 6.2 9.2 6.2a16 16 0 0 1-2.4 3.2M6.6 7.5A15.6 15.6 0 0 0 2.8 12S6 18.2 12 18.2c1.6 0 3-.4 4.2-1" />
      <path d="M4 4l16 16M9.9 10a2.8 2.8 0 0 0 4 4" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.2M12 7.8h.01" />
    </>
  ),
  alert: (
    <>
      <path d="M10.3 4.6 3.2 17a2 2 0 0 0 1.7 3h14.2a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9.5v4M12 16.7h.01" />
    </>
  ),
  refresh: (
    <>
      <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" />
      <path d="M19.5 4.5v4h-4" />
    </>
  ),
  external: (
    <>
      <path d="M13.5 4.5h6v6M19.5 4.5l-8 8" />
      <path d="M18 14v3.5a2 2 0 0 1-2 2H6.5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2H10" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3.5 5 6.3v5.2c0 4.3 2.9 7.6 7 9 4.1-1.4 7-4.7 7-9V6.3l-7-2.8Z" />
      <path d="m9 12 2.2 2.2L15.5 10" />
    </>
  ),
  store: (
    <>
      <path d="M4 9.5 5.5 4.5h13L20 9.5" />
      <path d="M4 9.5c0 1.5 1.2 2.5 2.7 2.5s2.6-1 2.6-2.5c0 1.5 1.2 2.5 2.7 2.5s2.7-1 2.7-2.5c0 1.5 1.1 2.5 2.6 2.5S20 11 20 9.5" />
      <path d="M5.5 12v7.5h13V12M10 19.5v-4.5h4v4.5" />
    </>
  ),
  sprout: (
    <>
      <path d="M12 20.5v-8" />
      <path d="M12 12.5C12 8.4 9 6 4.5 6c0 4.3 3 6.5 7.5 6.5Z" />
      <path d="M12 14.5c0-4 2.8-6.6 7.5-6.6 0 4.3-3 6.6-7.5 6.6Z" />
    </>
  ),
  sliders: (
    <>
      <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
      <circle cx="15" cy="7" r="2" />
      <circle cx="9" cy="17" r="2" />
    </>
  ),
  minus: <path d="M5 12h14" />,
}

export default function Icon({ name, size = 22, strokeWidth = 1.8, className, title }) {
  const content = PATHS[name]
  if (!content) return null
  return (
    <svg
      className={className ? `icon ${className}` : 'icon'}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      {content}
    </svg>
  )
}
