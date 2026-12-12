import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Uma entrada por view (página do Vite). O build vai para public/, que no Docker é o public-volume.
const pages = ['index', 'login', 'doctors', 'profile', 'photo', 'appointments', 'specialties', 'my-doctors', 'search', 'chat']

// Só o servidor de HMR (perfil "dev") usa o proxy: a API e o websocket continuam atrás do Nginx
const apiTarget = process.env.VITE_API_PROXY ?? 'http://localhost:8080'

export default defineConfig({
    root: 'resources',
    plugins: [react()],
    server: {
        proxy: {
            '/api': { target: apiTarget, changeOrigin: true },
            '/socket.io': { target: apiTarget, ws: true, changeOrigin: true }
        }
    },
    build: {
        outDir: '../public',
        emptyOutDir: true,
        rollupOptions: {
            input: Object.fromEntries(pages.map((page) => [page, `resources/${page}.html`]))
        }
    }
})
