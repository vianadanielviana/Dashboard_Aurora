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
import { initRelatoriosPage, exportReportPDF } from './src/relatorios.js';
import { initConfiguracoesPage } from './src/configuracoes.js';
import { initI18n } from './src/i18n.js';
import { initN8nIntegration } from './src/n8nIntegration.js';
import { initSyncService } from './src/syncService.js';
import { isAuthenticated, onAuthStateChange, signOut, getCurrentUser } from './src/auth.js';

// Expose export functions globally for onclick handlers
window.exportReportPDF = exportReportPDF;

// Expose logout function globally
window.handleLogout = async () => {
    await signOut();
    window.location.href = '/login.html';
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 Dashboard Lendário carregando...');

    try {
        // Check authentication first
        const authenticated = await isAuthenticated();

        if (!authenticated) {
            console.log('⚠️ Usuário não autenticado, redirecionando para login...');
            window.location.href = '/login.html';
            return;
        }

        console.log('✅ Usuário autenticado');

        // Get and display user info
        const { user } = await getCurrentUser();
        if (user) {
            updateUserDisplay(user);
        }

        // Listen for auth state changes
        onAuthStateChange((event, session) => {
            if (event === 'SIGNED_OUT') {
                window.location.href = '/login.html';
            }
        });

        // Initialize I18n first to set correct text
        initI18n();
        console.log('✅ I18n inicializado');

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

        // Initialize n8n Integration
        initN8nIntegration();
        console.log('✅ n8n Integration ativo');

        // Initialize Sync Service
        initSyncService();
        console.log('✅ Sync Service ativo');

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

        // Setup logout button with confirmation modal
        const logoutBtn = document.getElementById('logoutBtn');
        const logoutModalOverlay = document.getElementById('logoutModalOverlay');
        const cancelLogoutBtn = document.getElementById('cancelLogout');
        const confirmLogoutBtn = document.getElementById('confirmLogout');

        if (logoutBtn && logoutModalOverlay) {
            // Open modal on logout click
            logoutBtn.addEventListener('click', () => {
                logoutModalOverlay.classList.add('active');
            });

            // Cancel logout
            cancelLogoutBtn?.addEventListener('click', () => {
                logoutModalOverlay.classList.remove('active');
            });

            // Confirm logout
            confirmLogoutBtn?.addEventListener('click', async () => {
                console.log('👋 Logout confirmado...');
                await signOut();
                window.location.href = '/login.html';
            });

            // Close on overlay click
            logoutModalOverlay.addEventListener('click', (e) => {
                if (e.target === logoutModalOverlay) {
                    logoutModalOverlay.classList.remove('active');
                }
            });

            // Close on ESC
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && logoutModalOverlay.classList.contains('active')) {
                    logoutModalOverlay.classList.remove('active');
                }
            });
        }

        // Show success toast
        showToast('Sistema "Lendário" carregado com sucesso!', 'success');

    } catch (error) {
        console.error('❌ Erro na inicialização:', error);
        showToast('Erro ao inicializar aplicação', 'error');
    }
});

// Listen for route changes to initialize pages
window.addEventListener('hashchange', async () => {
    const newHash = window.location.hash.slice(1);
    if (newHash === 'relatorios') {
        await initRelatoriosPage();
    } else if (newHash === 'configuracoes') {
        initConfiguracoesPage();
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

// Update user display in header
function updateUserDisplay(user) {
    // Update user name in header if element exists
    const userNameElement = document.querySelector('.user-name, .header-user-name');
    if (userNameElement) {
        // Use email or metadata name
        const displayName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Usuário';
        userNameElement.textContent = displayName;
    }

    // Update user email if element exists
    const userEmailElement = document.querySelector('.user-email');
    if (userEmailElement && user.email) {
        userEmailElement.textContent = user.email;
    }

    // Update avatar initials
    const avatarElement = document.querySelector('.user-avatar, .header-avatar');
    if (avatarElement) {
        const name = user.user_metadata?.full_name || user.email || 'U';
        const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
        if (!avatarElement.querySelector('img')) {
            avatarElement.textContent = initials;
        }
    }
}
