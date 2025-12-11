/**
 * Main Entry Point - Dashboard Hackaton
 * Vite + Supabase Integration
 */

import './styles/main.css';
import { initSupabase } from './src/supabase.js';
import { initActivityChart, initStatusChart } from './src/charts.js';
import { initNeuralNetwork } from './src/digital-brain.js';
import { initApp } from './src/app.js';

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
