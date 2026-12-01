import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/context'
import { HOME_BY_PERFIL } from '../utils/constants'
import { LoadingScreen } from '../components/Feedback'

export default function HomeRedirect() {
  const { user, loading } = useAuth()
  if (loading) return <LoadingScreen />
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={HOME_BY_PERFIL[user.perfil] || '/perfil'} replace />
}
