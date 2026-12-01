import { useState } from 'react'
import { useLocation, useNavigationType, useOutlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { pageVariants, routeKind, transitionFor } from '../routes/transitions'
import TabBar from './TabBar'

export default function AppShell() {
  const location = useLocation()
  const navigationType = useNavigationType()
  const outlet = useOutlet()
  const [route, setRoute] = useState({ path: location.pathname, kind: 'none' })

  // A transição é decidida uma vez por troca de rota e não muda em re-renders,
  // para que a página que está saindo mantenha a animação certa até o fim.
  let kind = route.kind
  if (route.path !== location.pathname) {
    kind = transitionFor(route.path, location.pathname, navigationType)
    setRoute({ path: location.pathname, kind })
  }
  return (
    <div className="app">
      <div className="stage">
        <AnimatePresence initial={false} custom={kind}>
          <motion.div
            key={location.pathname}
            className="page"
            custom={kind}
            variants={pageVariants}
            initial="enter"
            animate="center"
            exit="exit"
          >
            {outlet}
          </motion.div>
        </AnimatePresence>
      </div>
      <TabBar hidden={routeKind(location.pathname) !== 'tab'} />
    </div>
  )
}
