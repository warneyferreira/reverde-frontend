import { useState } from 'react'
import { Link } from 'react-router-dom'
import { API_URL } from '../api/client'
import { useAuth } from '../auth/context'
import Icon from '../components/Icon'
import Screen from '../components/Screen'
import Sheet from '../components/Sheet'
import { Avatar } from '../components/ui'
import { PERFIL, PERFIL_LABEL } from '../utils/constants'

const ADMIN_URL = API_URL.replace(/\/api\/?$/, '/admin/')

export default function Perfil() {
  const { user, logout } = useAuth()
  const [confirmOut, setConfirmOut] = useState(false)

  return (
    <Screen title="Perfil" tabbed>
      <section className="profile">
        <Avatar name={user.nome} size={76} />
        <h2>{user.nome}</h2>
        <span className="pill pill--green">{PERFIL_LABEL[user.perfil]}</span>
      </section>

      <div className="list-group">
        <div className="list-row">
          <Icon name="message" />
          <span className="list-row-main">
            <span className="list-row-label">E-mail</span>
            <span>{user.email}</span>
          </span>
        </div>
        <div className="list-row">
          <Icon name="phone" />
          <span className="list-row-main">
            <span className="list-row-label">Telefone</span>
            <span>{user.telefone}</span>
          </span>
        </div>
      </div>

      {user.perfil === PERFIL.GERADOR && (
        <div className="list-group">
          <Link to="/ponto" className="list-row">
            <Icon name="store" />
            <span className="list-row-main">Ponto de retirada</span>
            <Icon name="chevron-right" size={18} />
          </Link>
        </div>
      )}

      {user.perfil === PERFIL.ADMIN && (
        <div className="list-group">
          <a href={ADMIN_URL} target="_blank" rel="noreferrer" className="list-row">
            <Icon name="shield" />
            <span className="list-row-main">Validar e bloquear cadastros</span>
            <Icon name="external" size={18} />
          </a>
        </div>
      )}

      <div className="list-group">
        <button type="button" className="list-row list-row--danger" onClick={() => setConfirmOut(true)}>
          <Icon name="logout" />
          <span className="list-row-main">Sair da conta</span>
        </button>
      </div>

      <p className="footnote">ReVerde, Teresina. Resíduo orgânico de volta para a terra.</p>

      <Sheet
        open={confirmOut}
        onClose={() => setConfirmOut(false)}
        title="Sair da conta?"
        description="Você vai precisar do e-mail e da senha para entrar de novo."
        footer={
          <div className="stack">
            <button type="button" className="btn btn--danger btn--block btn--lg" onClick={logout}>
              Sair
            </button>
            <button type="button" className="btn btn--plain btn--block" onClick={() => setConfirmOut(false)}>
              Continuar conectado
            </button>
          </div>
        }
      />
    </Screen>
  )
}
