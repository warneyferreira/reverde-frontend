export default function FormField({
  label,
  htmlFor,
  error,
  hint,
  required,
  className = '',
  children,
}) {
  const describedBy = error ? `${htmlFor}-error` : hint ? `${htmlFor}-hint` : undefined
  return (
    <div className={`field ${error ? 'has-error' : ''} ${className}`.trim()} data-describedby={describedBy}>
      {label && (
        <label htmlFor={htmlFor}>
          {label}
          {required && <span className="required-mark" aria-hidden="true">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="field-error" id={`${htmlFor}-error`} role="alert">
          {error}
        </p>
      ) : (
        hint && (
          <p className="field-hint" id={`${htmlFor}-hint`}>
            {hint}
          </p>
        )
      )}
    </div>
  )
}
