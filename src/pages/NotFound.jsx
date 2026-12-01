import { Link } from 'react-router-dom'
import Logo from '../components/Logo'

export default function NotFound() {
  return (
    <div className="not-found">
      <Logo />
      <p className="eyebrow">Erro 404</p>
      <h1>Esta página não existe</h1>
      <p>O endereço pode ter mudado ou o link está incorreto.</p>
      <Link className="btn btn-primary" to="/">
        Voltar ao início
      </Link>
    </div>
  )
}
