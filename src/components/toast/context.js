import { createContext, useContext } from 'react'

export const ToastContext = createContext(() => {})

// toast('Oferta publicada') ou toast('Falhou', { tone: 'error' })
export function useToast() {
  return useContext(ToastContext)
}
