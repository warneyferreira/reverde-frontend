import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './context'
import { HOME_BY_PERFIL } from '../utils/constants'
import { LoadingScreen } from '../components/Feedback'

export function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <LoadingScreen label="Preparando sua sessão" />

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (roles && !roles.includes(user.perfil)) {
    return <Navigate to={HOME_BY_PERFIL[user.perfil] || '/'} replace />
  }

  return children ?? <Outlet />
}

export function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <LoadingScreen label="Preparando sua sessão" />
  if (user) return <Navigate to={HOME_BY_PERFIL[user.perfil] || '/'} replace />
  return children ?? <Outlet />
}
