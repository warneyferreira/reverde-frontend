import { Link } from 'react-router-dom'
import Logo from '../components/Logo'

export default function AuthStub({ title }) {
  return (
    <div className="auth-shell auth-stub">
      <div className="auth-panel">
        <Logo />
        <h1>{title}</h1>
        <p>Estamos preparando esta etapa. Use o link abaixo para voltar ao início.</p>
        <Link className="btn btn-primary" to="/">
          Voltar ao início
        </Link>
      </div>
    </div>
  )
}
