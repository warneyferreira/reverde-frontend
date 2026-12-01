import { NavLink } from 'react-router-dom'
import { useAuth } from '../auth/context'
import { PERFIL } from '../utils/constants'
import Icon from './Icon'

const NAV_ITEMS = {
  [PERFIL.GERADOR]: [
    { to: '/ofertas', label: 'Ofertas', icon: 'list' },
    { to: '/solicitacoes', label: 'Solicitações', icon: 'truck' },
    { to: '/perfil', label: 'Perfil', icon: 'user' },
  ],
  [PERFIL.RECEPTOR]: [
    { to: '/mapa', label: 'Mapa', icon: 'map' },
    { to: '/coletas', label: 'Coletas', icon: 'truck' },
    { to: '/perfil', label: 'Perfil', icon: 'user' },
  ],
  [PERFIL.ADMIN]: [
    { to: '/indicadores', label: 'Painel', icon: 'chart' },
    { to: '/perfil', label: 'Perfil', icon: 'user' },
  ],
}

export default function BottomNav() {
  const { user } = useAuth()
  const items = NAV_ITEMS[user?.perfil] || []

  return (
    <nav className="bottom-nav" aria-label="Navegação principal">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/perfil'}
          className={({ isActive }) => `nav-item ${isActive ? 'is-active' : ''}`.trim()}
        >
          <Icon name={item.icon} size={21} />
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
