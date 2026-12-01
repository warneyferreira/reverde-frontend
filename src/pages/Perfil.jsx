import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/context'
import { initials } from '../utils/initials'
import PageHeader from '../components/PageHeader'
import Icon from '../components/Icon'
import { PERFIL, PERFIL_LABEL } from '../utils/constants'

const ADMIN_URL = 'http://localhost:8000/admin/'

export default function Perfil() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  const quickLinks =
    user.perfil === PERFIL.GERADOR
      ? [
          { to: '/ofertas', icon: 'list', label: 'Minhas ofertas', hint: 'Publicar e gerenciar resíduos' },
          { to: '/solicitacoes', icon: 'truck', label: 'Solicitações', hint: 'Aceitar e confirmar coletas' },
          { to: '/ponto', icon: 'pin', label: 'Ponto de geração', hint: 'Endereço e localização no mapa' },
        ]
      : user.perfil === PERFIL.RECEPTOR
        ? [
            { to: '/mapa', icon: 'map', label: 'Ofertas próximas', hint: 'Encontrar resíduo perto de você' },
            { to: '/coletas', icon: 'truck', label: 'Minhas coletas', hint: 'Acompanhar solicitações' },
          ]
        : [{ to: '/indicadores', icon: 'chart', label: 'Painel de indicadores', hint: 'Impacto das coletas' }]

  return (
    <div className="page">
      <PageHeader eyebrow="Sua conta" title="Perfil" description="Dados de acesso e atalhos da sua conta." />

      <section className="profile-hero">
        <span className="avatar avatar-lg">{initials(user.nome)}</span>
        <div className="profile-hero-copy">
          <p className="eyebrow">Conta ReVerde</p>
          <h2>{user.nome}</h2>
          <div className="profile-badges">
            <span className="badge badge-green">{PERFIL_LABEL[user.perfil]}</span>
            <span className={`badge ${user.validado ? 'badge-blue' : 'badge-amber'}`}>
              {user.validado ? 'Cadastro validado' : 'Validação em análise'}
            </span>
          </div>
        </div>
      </section>

      {!user.validado && user.perfil !== PERFIL.ADMIN && (
        <div className="alert alert-info profile-note">
          <Icon name="info" size={19} />
          <div className="alert-copy">
            <strong>Seu cadastro está em análise.</strong>
            <span>Você já pode usar a plataforma normalmente enquanto o administrador valida os dados.</span>
          </div>
        </div>
      )}

      <div className="profile-grid">
        <section className="card profile-details">
          <h3>Dados de contato</h3>
          <dl>
            <div>
              <dt>E-mail</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Telefone</dt>
              <dd>{user.telefone}</dd>
            </div>
            <div>
              <dt>Perfil</dt>
              <dd>{PERFIL_LABEL[user.perfil]}</dd>
            </div>
            <div>
              <dt>Situação</dt>
              <dd>{user.validado ? 'Validado' : 'Aguardando validação'}</dd>
            </div>
          </dl>
        </section>

        <section className="card profile-shortcuts">
          <h3>Atalhos</h3>
          <div className="shortcut-list">
            {quickLinks.map((item) => (
              <Link key={item.to} to={item.to} className="shortcut">
                <span className="shortcut-icon">
                  <Icon name={item.icon} size={19} />
                </span>
                <span className="shortcut-copy">
                  <strong>{item.label}</strong>
                  <small>{item.hint}</small>
                </span>
                <Icon name="chevron-right" size={17} />
              </Link>
            ))}
            {user.perfil === PERFIL.ADMIN && (
              <a className="shortcut" href={ADMIN_URL} target="_blank" rel="noreferrer">
                <span className="shortcut-icon">
                  <Icon name="shield" size={19} />
                </span>
                <span className="shortcut-copy">
                  <strong>Moderação no Django Admin</strong>
                  <small>Validar, bloquear e desbloquear usuários</small>
                </span>
                <Icon name="chevron-right" size={17} />
              </a>
            )}
          </div>
        </section>
      </div>

      <button type="button" className="btn btn-secondary logout-button" onClick={handleLogout}>
        <Icon name="logout" size={18} />
        Sair da conta
      </button>
    </div>
  )
}
