import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from './Icon'
import { goBackOr } from '../utils/navigation'

// Tela com título grande que encolhe para a barra translúcida ao rolar.
// `back` é a rota de fallback quando não há histórico (link aberto direto);
// `left` substitui o botão de voltar (ex.: fechar um modal).
export default function Screen({
  title,
  subtitle,
  back,
  left,
  right,
  footer,
  large = true,
  tabbed = false,
  className = '',
  children,
}) {
  const navigate = useNavigate()
  const scrollRef = useRef(null)
  const titleRef = useRef(null)
  const [scrolledPast, setScrolledPast] = useState(false)
  // Sem título grande a barra fica sempre compacta (mesmo se o componente for reaproveitado).
  const compact = !large || scrolledPast

  useEffect(() => {
    if (!large || !titleRef.current || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(([entry]) => setScrolledPast(!entry.isIntersecting), {
      root: scrollRef.current,
      rootMargin: '-52px 0px 0px 0px',
    })
    observer.observe(titleRef.current)
    return () => observer.disconnect()
  }, [large])

  const goBack = () => goBackOr(navigate, back)

  const classes = ['screen', tabbed && 'screen--tabbed', footer && 'screen--footer', className]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes}>
      <header className={compact ? 'navbar is-compact' : 'navbar'}>
        <div className="navbar-side">
          {left ??
            (back && (
              <button type="button" className="nav-back" onClick={goBack} aria-label="Voltar">
                <Icon name="chevron-left" size={26} strokeWidth={2.2} />
              </button>
            ))}
        </div>
        <div className="navbar-title" aria-hidden={large ? !compact : undefined}>
          {title}
        </div>
        <div className="navbar-side navbar-side--end">{right}</div>
      </header>

      <div className="screen-scroll" ref={scrollRef}>
        {large ? (
          <div className="large-title" ref={titleRef}>
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>
        ) : (
          <h1 className="sr-only">{title}</h1>
        )}
        <div className="screen-content">{children}</div>
      </div>

      {footer && <div className="screen-footer">{footer}</div>}
    </div>
  )
}
