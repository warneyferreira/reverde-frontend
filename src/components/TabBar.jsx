import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { motion } from 'motion/react'
import { useAuth } from '../auth/context'
import { solicitacoesApi } from '../api/services'
import { PERFIL } from '../utils/constants'
import { haptic } from '../utils/haptics'
import Icon from './Icon'

// Cinco abas por perfil, como nos apps nativos; o gerador tem a ação "Doar" no centro.
const IMPACTO = { to: '/impacto', label: 'Impacto', icon: 'chart' }
const PERFIL_TAB = { to: '/perfil', label: 'Perfil', icon: 'user' }

const TABS = {
  [PERFIL.GERADOR]: [
    { to: '/ofertas', label: 'Ofertas', icon: 'crate' },
    { to: '/pedidos', label: 'Pedidos', icon: 'inbox', badge: true },
    { action: true, to: '/ofertas/nova', label: 'Doar' },
    IMPACTO,
    PERFIL_TAB,
  ],
  [PERFIL.RECEPTOR]: [
    { to: '/mapa', label: 'Mapa', icon: 'map' },
    { to: '/lista', label: 'Lista', icon: 'list' },
    { to: '/coletas', label: 'Coletas', icon: 'truck' },
    IMPACTO,
    PERFIL_TAB,
  ],
  [PERFIL.ADMIN]: [
    IMPACTO,
    { to: '/mapa', label: 'Mapa', icon: 'map' },
    { to: '/lista', label: 'Lista', icon: 'list' },
    { to: '/coletas', label: 'Coletas', icon: 'truck' },
    PERFIL_TAB,
  ],
}

function usePendingCount(enabled) {
  const { pathname } = useLocation()
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!enabled) return undefined
    let active = true
    solicitacoesApi
      .list({ status: 'PENDENTE' })
      .then(({ data }) => active && setCount(Array.isArray(data) ? data.length : 0))
      .catch(() => {})
    return () => {
      active = false
    }
  }, [enabled, pathname])
  return count
}

export default function TabBar({ hidden }) {
  const { user } = useAuth()
  const tabs = TABS[user?.perfil] || [PERFIL_TAB]
  const pendentes = usePendingCount(user?.perfil === PERFIL.GERADOR)

  return (
    <motion.nav
      className="tabbar"
      aria-label="Navegação principal"
      initial={false}
      animate={{ y: hidden ? '200%' : 0 }}
      transition={{ type: 'spring', duration: 0.4, bounce: 0 }}
      inert={hidden ? '' : undefined}
    >
      {tabs.map((tab) =>
        tab.action ? (
          <Link key={tab.to} to={tab.to} className="tab-action" onClick={() => haptic()}>
            <span className="tab-action-button">
              <Icon name="plus" size={26} strokeWidth={2.4} />
            </span>
            <span className="tab-label">{tab.label}</span>
          </Link>
        ) : (
          <NavLink key={tab.to} to={tab.to} className="tab" end>
            {({ isActive }) => (
              <>
                <span className="tab-icon">
                  {isActive && (
                    <motion.span
                      layoutId="tab-pill"
                      className="tab-pill"
                      transition={{ type: 'spring', duration: 0.4, bounce: 0 }}
                    />
                  )}
                  <Icon name={tab.icon} size={24} strokeWidth={isActive ? 2.1 : 1.8} />
                  {tab.badge && pendentes > 0 && (
                    <span className="tab-badge" aria-label={`${pendentes} pedidos novos`}>
                      {pendentes > 9 ? '9+' : pendentes}
                    </span>
                  )}
                </span>
                <span className="tab-label">{tab.label}</span>
              </>
            )}
          </NavLink>
        ),
      )}
    </motion.nav>
  )
}
