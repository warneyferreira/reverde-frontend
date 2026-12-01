import { Link, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/context'
import { PERFIL_LABEL } from '../utils/constants'
import { initials } from '../utils/initials'
import BottomNav from './BottomNav'
import Logo from './Logo'

export default function Layout() {
  const { user } = useAuth()

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand-link" aria-label="ReVerde, ir para o início">
            <Logo />
          </Link>
          <Link to="/perfil" className="user-chip" aria-label="Abrir perfil">
            <span className="avatar avatar-sm">{initials(user?.nome)}</span>
            <span className="user-chip-copy">
              <strong>{user?.nome?.split(' ')[0]}</strong>
              <small>{PERFIL_LABEL[user?.perfil]}</small>
            </span>
          </Link>
        </div>
      </header>

      <main className="app-main">
        <Outlet />
      </main>

      <BottomNav />
    </div>
  )
}
