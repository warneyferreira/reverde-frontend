import { LogoMark } from './Logo'

export default function Splash({ label = 'Abrindo o ReVerde' }) {
  return (
    <div className="splash" role="status" aria-label={label}>
      <LogoMark size={72} animated />
    </div>
  )
}
