// Como cada troca de rota anima, imitando a navegação nativa:
// abas trocam com fade, telas internas entram pela direita (push/pop)
// e a criação/edição de oferta sobe como modal.
const TAB_ROOTS = new Set(['/ofertas', '/pedidos', '/impacto', '/perfil', '/mapa', '/lista', '/coletas'])
const MODAL_ROUTES = [/^\/ofertas\/nova$/, /^\/ofertas\/\d+\/editar$/]

export function routeKind(pathname) {
  if (MODAL_ROUTES.some((pattern) => pattern.test(pathname))) return 'modal'
  if (TAB_ROOTS.has(pathname)) return 'tab'
  return 'push'
}

export function transitionFor(previous, next, navigationType) {
  if (!previous || previous === next) return 'none'
  const from = routeKind(previous)
  const to = routeKind(next)
  if (to === 'modal' && from !== 'modal') return 'up'
  if (from === 'modal' && to !== 'modal') return 'down'
  if (from === 'tab' && to === 'tab') return 'fade'
  if (to === 'tab') return 'pop'
  return navigationType === 'POP' ? 'pop' : 'push'
}

const SPRING = { type: 'spring', duration: 0.44, bounce: 0 }
const FADE_IN = { duration: 0.2, ease: [0.2, 0, 0, 1] }

export const pageVariants = {
  enter: (kind) => {
    switch (kind) {
      case 'push':
        return { x: '100%', y: 0, opacity: 1, zIndex: 2 }
      case 'pop':
        return { x: '-24%', y: 0, opacity: 1, zIndex: 1 }
      case 'up':
        return { x: 0, y: '100%', opacity: 1, zIndex: 2 }
      case 'down':
        return { x: 0, y: 0, opacity: 1, zIndex: 1 }
      case 'fade':
        return { x: 0, y: 0, opacity: 0, zIndex: 2 }
      default:
        return { x: 0, y: 0, opacity: 1, zIndex: 1 }
    }
  },
  center: (kind) => ({
    x: 0,
    y: 0,
    opacity: 1,
    transition: kind === 'fade' ? FADE_IN : SPRING,
  }),
  exit: (kind) => {
    switch (kind) {
      case 'push':
        return { x: '-24%', zIndex: 1, transition: SPRING }
      case 'pop':
        return { x: '100%', zIndex: 2, transition: SPRING }
      case 'up':
        return { opacity: 1, zIndex: 1, transition: { duration: 0.44 } }
      case 'down':
        return { y: '100%', zIndex: 2, transition: { type: 'spring', duration: 0.36, bounce: 0 } }
      case 'fade':
        return { opacity: 0, zIndex: 1, transition: { duration: 0.12 } }
      default:
        return { opacity: 0, transition: { duration: 0 } }
    }
  },
}
