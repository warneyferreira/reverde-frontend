import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  // Dentro do Docker o backend não está em localhost: o compose define API_PROXY_TARGET.
  const target = loadEnv(mode, process.cwd(), '').API_PROXY_TARGET || 'http://localhost:8000'
  // Mantém o Host original para o Django validar CSRF do admin contra o mesmo endereço.
  const backend = { target, changeOrigin: false }

  return {
    plugins: [react()],
    server: {
      host: '0.0.0.0',
      port: 5173,
      strictPort: true,
      // /api, o Django Admin e seus estáticos passam pelo mesmo endereço do app:
      // o celular na rede só precisa alcançar a porta 5173.
      proxy: { '/api': backend, '/admin': backend, '/static': backend },
    },
    preview: {
      host: '0.0.0.0',
      port: 4173,
    },
    build: {
      rollupOptions: {
        output: {
          // Bibliotecas em arquivos próprios: mudam pouco e ficam no cache do celular entre deploys.
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            motion: ['motion'],
            map: ['leaflet', 'react-leaflet'],
          },
        },
      },
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: './src/test/setup.js',
      css: false,
      restoreMocks: true,
    },
  }
})
