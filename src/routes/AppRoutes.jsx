import { Route, Routes } from 'react-router-dom'
import { HomeRedirect, ProtectedRoute, PublicOnlyRoute } from '../auth/ProtectedRoute'
import AppShell from '../components/AppShell'
import { PERFIL } from '../utils/constants'
import Login from '../pages/auth/Login'
import Register from '../pages/auth/Register'
import Impacto from '../pages/Impacto'
import NotFound from '../pages/NotFound'
import Perfil from '../pages/Perfil'
import NovaOferta from '../pages/gerador/NovaOferta'
import Ofertas from '../pages/gerador/Ofertas'
import Pedidos from '../pages/gerador/Pedidos'
import Ponto from '../pages/gerador/Ponto'
import Coletas from '../pages/receptor/Coletas'
import Lista from '../pages/receptor/Lista'
import Mapa from '../pages/receptor/Mapa'
import Oferta from '../pages/receptor/Oferta'

const only = (perfis, element) => <ProtectedRoute roles={perfis}>{element}</ProtectedRoute>
const GERADOR = [PERFIL.GERADOR]
// Mapa, lista e coletas: o receptor usa; o gestor acompanha em modo leitura.
const BUSCA = [PERFIL.RECEPTOR, PERFIL.ADMIN]

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Register />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route index element={<HomeRedirect />} />
          <Route path="perfil" element={<Perfil />} />
          <Route path="impacto" element={<Impacto />} />

          <Route path="ofertas" element={only(GERADOR, <Ofertas />)} />
          <Route path="ofertas/nova" element={only(GERADOR, <NovaOferta />)} />
          <Route path="ofertas/:id/editar" element={only(GERADOR, <NovaOferta />)} />
          <Route path="pedidos" element={only(GERADOR, <Pedidos />)} />
          <Route path="ponto" element={only(GERADOR, <Ponto />)} />

          <Route path="mapa" element={only(BUSCA, <Mapa />)} />
          <Route path="lista" element={only(BUSCA, <Lista />)} />
          <Route path="oferta/:id" element={only(BUSCA, <Oferta />)} />
          <Route path="coletas" element={only(BUSCA, <Coletas />)} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
