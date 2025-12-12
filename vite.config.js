import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig({
    root: './',
    publicDir: 'public',
    build: {
        outDir: 'dist',
        emptyOutDir: true,
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                login: resolve(__dirname, 'login.html'),
                register: resolve(__dirname, 'register.html')
            }
        }
    },
    server: {
        port: 3000,
        open: true
    },
    preview: {
        port: process.env.PORT || 4173,
        host: '0.0.0.0',
        allowedHosts: [
            'dashboard-hackaton-production.up.railway.app',
            '.railway.app'
        ]
    }
})
