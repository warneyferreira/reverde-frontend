import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute, PublicOnlyRoute } from '../auth/ProtectedRoute'
import Layout from '../components/Layout'
import { PERFIL } from '../utils/constants'
import AuthStub from '../pages/AuthStub'
import HomeRedirect from '../pages/HomeRedirect'
import NotFound from '../pages/NotFound'
import Perfil from '../pages/Perfil'
import PlaceholderPage from '../pages/PlaceholderPage'

export default function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <AuthStub title="Entrar" />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/cadastro"
        element={
          <PublicOnlyRoute>
            <AuthStub title="Criar conta" />
          </PublicOnlyRoute>
        }
      />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<HomeRedirect />} />
          <Route path="perfil" element={<Perfil />} />

          <Route
            path="ofertas"
            element={
              <ProtectedRoute roles={[PERFIL.GERADOR]}>
                <PlaceholderPage title="Minhas ofertas" />
              </ProtectedRoute>
            }
          />
          <Route
            path="solicitacoes"
            element={
              <ProtectedRoute roles={[PERFIL.GERADOR]}>
                <PlaceholderPage title="Solicitações" />
              </ProtectedRoute>
            }
          />
          <Route
            path="ponto"
            element={
              <ProtectedRoute roles={[PERFIL.GERADOR]}>
                <PlaceholderPage title="Ponto de geração" />
              </ProtectedRoute>
            }
          />
          <Route
            path="mapa"
            element={
              <ProtectedRoute roles={[PERFIL.RECEPTOR]}>
                <PlaceholderPage title="Ofertas próximas" />
              </ProtectedRoute>
            }
          />
          <Route
            path="coletas"
            element={
              <ProtectedRoute roles={[PERFIL.RECEPTOR]}>
                <PlaceholderPage title="Minhas coletas" />
              </ProtectedRoute>
            }
          />
          <Route
            path="indicadores"
            element={
              <ProtectedRoute roles={[PERFIL.ADMIN]}>
                <PlaceholderPage title="Indicadores" />
              </ProtectedRoute>
            }
          />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
