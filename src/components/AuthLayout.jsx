import { Link } from 'react-router-dom'
import Icon from './Icon'
import Logo from './Logo'

export default function AuthLayout({ children, mobileLink }) {
  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <Logo />
        <div className="auth-aside-content">
          <span className="auth-kicker">
            <Icon name="leaf" size={16} />
            Resíduo que vira vida
          </span>
          <h2>
            Sobra na feira. <em>Vida no campo.</em>
          </h2>
          <p>
            O ReVerde conecta feiras, mercados e a CEASA de Teresina a produtores e hortas
            comunitárias que transformam resíduo orgânico em solo fértil.
          </p>
          <ul className="auth-benefits">
            <li>
              <span className="benefit-icon">
                <Icon name="map" size={16} />
              </span>
              Encontre resíduo perto de você no mapa de Teresina.
            </li>
            <li>
              <span className="benefit-icon">
                <Icon name="truck" size={16} />
              </span>
              Combine a retirada direto com quem gera o resíduo.
            </li>
            <li>
              <span className="benefit-icon">
                <Icon name="chart" size={16} />
              </span>
              Acompanhe o volume que deixou de ir para o aterro.
            </li>
          </ul>
        </div>
        <div className="auth-aside-footer">
          <span>Teresina, Piauí</span>
          <span className="dot" />
          <span>MVP 2026</span>
          <span className="dot" />
          <span>Dados protegidos pela LGPD</span>
        </div>
      </aside>

      <section className="auth-panel">
        <div className="auth-panel-inner">
          <div className="auth-mobile-head">
            <Logo />
            {mobileLink && (
              <Link to={mobileLink.to} className="btn btn-secondary btn-sm">
                {mobileLink.label}
              </Link>
            )}
          </div>
          {children}
        </div>
      </section>
    </div>
  )
}
