// Volta no histórico do app; sem histórico (link aberto direto), vai para o fallback.
export function goBackOr(navigate, fallback) {
  if ((window.history.state?.idx ?? 0) > 0) navigate(-1)
  else navigate(fallback, { replace: true })
}
