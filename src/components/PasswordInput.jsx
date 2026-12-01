import { useState } from 'react'
import Icon from './Icon'

export default function PasswordInput({
  id,
  value,
  onChange,
  autoComplete = 'current-password',
  placeholder = 'Sua senha',
  invalid,
  describedBy,
  name = 'password',
}) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="input-group password-group">
      <Icon name="lock" size={18} />
      <input
        id={id}
        name={name}
        type={visible ? 'text' : 'password'}
        className="input"
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
      />
      <button
        type="button"
        className="password-toggle"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
        aria-pressed={visible}
      >
        <Icon name={visible ? 'eye-off' : 'eye'} size={18} />
      </button>
    </div>
  )
}
