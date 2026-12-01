// Vibração curta nos momentos de confirmação (Android). iOS Safari ignora a API.
const PATTERNS = { tap: 8, success: [12, 40, 18], warning: [20, 60, 20] }

export function haptic(kind = 'tap') {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return
  try {
    navigator.vibrate(PATTERNS[kind] ?? PATTERNS.tap)
  } catch {
    // Alguns navegadores bloqueiam a vibração sem gesto do usuário.
  }
}
