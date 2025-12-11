/**
 * Main Entry Point - Dashboard Hackaton
 * Vite + Supabase Integration
 */

import './styles/main.css';
import { initSupabase } from './src/supabase.js';
import { initActivityChart, initStatusChart } from './src/charts.js';
import { initNeuralNetwork } from './src/digital-brain.js';
import { initApp } from './src/app.js';
import { initRouter } from './src/router.js';
import { initRelatoriosPage } from './src/relatorios.js';
import { initConfiguracoesPage } from './src/configuracoes.js';

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 Dashboard Lendário carregando...');

    try {
        // Initialize Supabase
        await initSupabase();
        console.log('✅ Supabase conectado');

        // Initialize Charts
        initActivityChart();
        initStatusChart();
        console.log('✅ Charts inicializados');

        // Initialize Neural Network
        initNeuralNetwork();
        console.log('✅ Digital Brain ativo');

        // Initialize App (table, interactions)
        await initApp();
        console.log('✅ App inicializado');

        // Initialize Router (must be after App to have elements ready)
        initRouter();
        console.log('✅ Router configurado');

        // Initialize page-specific modules based on current route
        const hash = window.location.hash.slice(1) || 'dashboard';
        if (hash === 'relatorios') {
            await initRelatoriosPage();
        } else if (hash === 'configuracoes') {
            initConfiguracoesPage();
        }

        // Listen for route changes to initialize pages
        window.addEventListener('hashchange', async () => {
            const newHash = window.location.hash.slice(1);
            if (newHash === 'relatorios') {
                await initRelatoriosPage();
            } else if (newHash === 'configuracoes') {
                initConfiguracoesPage();
            }
        });

        // Show success toast
        showToast('Sistema "Lendário" carregado com sucesso!', 'success');

    } catch (error) {
        console.error('❌ Erro ao carregar:', error);
        showToast('Erro ao conectar com o banco de dados', 'error');
    }
});

// Toast notification helper
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-content">${message}</div>
        <button class="toast-close" onclick="this.parentElement.remove()">×</button>
    `;
    container.appendChild(toast);

    setTimeout(() => toast.remove(), 5000);
}

// Export functions for global access (for onclick handlers in HTML)
window.exportReportPDF = () => {
    import('./src/relatorios.js').then(m => m.exportReportPDF());
};

window.exportTableCSV = () => {
    import('./src/relatorios.js').then(m => m.exportTableCSV());
};

