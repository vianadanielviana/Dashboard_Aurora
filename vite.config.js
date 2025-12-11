import { defineConfig } from 'vite'

export default defineConfig({
    root: './',
    publicDir: 'public',
    build: {
        outDir: 'dist',
        emptyOutDir: true
    },
    server: {
        port: 3000,
        open: true
    },
    preview: {
        port: process.env.PORT || 4173,
        host: '0.0.0.0',
        allowedHosts: ['dashboard-hackaton-production.up.railway.app', '.railway.app']
    }
})
