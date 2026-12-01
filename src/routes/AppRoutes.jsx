import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute, PublicOnlyRoute } from '../auth/ProtectedRoute'
import Layout from '../components/Layout'
import { PERFIL } from '../utils/constants'
import HomeRedirect from '../pages/HomeRedirect'
import Login from '../pages/Login'
import NotFound from '../pages/NotFound'
import Perfil from '../pages/Perfil'
import PlaceholderPage from '../pages/PlaceholderPage'
import Register from '../pages/Register'
import MinhasOfertas from '../pages/gerador/MinhasOfertas'
import NovaOferta from '../pages/gerador/NovaOferta'
import Ponto from '../pages/gerador/Ponto'
import Mapa from '../pages/receptor/Mapa'
import MinhasColetas from '../pages/receptor/MinhasColetas'
import OfertaDetalhe from '../pages/receptor/OfertaDetalhe'

export default function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <Login />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/cadastro"
        element={
          <PublicOnlyRoute>
            <Register />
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
                <MinhasOfertas />
              </ProtectedRoute>
            }
          />
          <Route
            path="ofertas/nova"
            element={
              <ProtectedRoute roles={[PERFIL.GERADOR]}>
                <NovaOferta />
              </ProtectedRoute>
            }
          />
          <Route
            path="ofertas/:id/editar"
            element={
              <ProtectedRoute roles={[PERFIL.GERADOR]}>
                <NovaOferta />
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
                <Ponto />
              </ProtectedRoute>
            }
          />
          <Route
            path="mapa"
            element={
              <ProtectedRoute roles={[PERFIL.RECEPTOR]}>
                <Mapa />
              </ProtectedRoute>
            }
          />
          <Route
            path="oferta/:id"
            element={
              <ProtectedRoute roles={[PERFIL.RECEPTOR]}>
                <OfertaDetalhe />
              </ProtectedRoute>
            }
          />
          <Route
            path="coletas"
            element={
              <ProtectedRoute roles={[PERFIL.RECEPTOR]}>
                <MinhasColetas />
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
