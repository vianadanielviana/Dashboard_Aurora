/**
 * Configurações Page Module
 * Academia Lendária Dashboard
 */

// Settings state
let settings = {
    geral: {
        dashboardName: 'Dashboard Onboarding',
        timezone: 'America/Sao_Paulo',
        autoRefresh: '5min'
    },
    notificacoes: {
        alunoTravado: true,
        alunoRisco: true,
        novoAluno: false,
        alunoIntegrado: true,
        relatorioSemanal: true,
        canais: {
            email: true,
            whatsapp: true,
            slack: false
        }
    },
    aparencia: {
        tema: 'dark',
        corDestaque: 'gold',
        sidebarCompacta: false,
        animacoes: true
    }
};

// Load settings from localStorage
function loadSettings() {
    const saved = localStorage.getItem('dashboardSettings');
    if (saved) {
        try {
            settings = JSON.parse(saved);
        } catch (e) {
            console.warn('Could not load settings:', e);
        }
    }
}

// Save settings to localStorage
function saveSettings() {
    localStorage.setItem('dashboardSettings', JSON.stringify(settings));
    showToast('success', 'Configurações salvas', 'Suas preferências foram atualizadas.');
}

/**
 * Initialize Settings Page
 */
export function initConfiguracoesPage() {
    loadSettings();
    initSettingsNavigation();
    initGeneralSettings();
    initNotificationSettings();
    initAppearanceSettings();
    initDataManagement();
    initIntegrations();

    console.log('⚙️ Configurações page initialized');
}

/**
 * Initialize Settings Navigation
 */
function initSettingsNavigation() {
    const navItems = document.querySelectorAll('.settings-nav-item');
    const sections = document.querySelectorAll('.settings-section');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetId = item.getAttribute('data-section');

            // Update active nav
            navItems.forEach(n => n.classList.remove('active'));
            item.classList.add('active');

            // Show target section
            sections.forEach(section => {
                section.style.display = section.id === targetId ? 'block' : 'none';
            });
        });
    });
}

/**
 * Initialize General Settings
 */
function initGeneralSettings() {
    const dashboardNameInput = document.getElementById('settingDashboardName');
    const timezoneSelect = document.getElementById('settingTimezone');
    const autoRefreshSelect = document.getElementById('settingAutoRefresh');

    // Set initial values
    if (dashboardNameInput) {
        dashboardNameInput.value = settings.geral.dashboardName;
        dashboardNameInput.addEventListener('change', (e) => {
            settings.geral.dashboardName = e.target.value;
            saveSettings();
        });
    }

    if (timezoneSelect) {
        timezoneSelect.value = settings.geral.timezone;
        timezoneSelect.addEventListener('change', (e) => {
            settings.geral.timezone = e.target.value;
            saveSettings();
        });
    }

    if (autoRefreshSelect) {
        autoRefreshSelect.value = settings.geral.autoRefresh;
        autoRefreshSelect.addEventListener('change', (e) => {
            settings.geral.autoRefresh = e.target.value;
            saveSettings();
        });
    }
}

/**
 * Initialize Notification Settings
 */
function initNotificationSettings() {
    const toggleIds = [
        { id: 'toggleAlunoTravado', key: 'alunoTravado' },
        { id: 'toggleAlunoRisco', key: 'alunoRisco' },
        { id: 'toggleNovoAluno', key: 'novoAluno' },
        { id: 'toggleAlunoIntegrado', key: 'alunoIntegrado' },
        { id: 'toggleRelatorioSemanal', key: 'relatorioSemanal' }
    ];

    toggleIds.forEach(({ id, key }) => {
        const toggle = document.getElementById(id);
        if (toggle) {
            // Set initial state
            toggle.classList.toggle('active', settings.notificacoes[key]);

            toggle.addEventListener('click', () => {
                settings.notificacoes[key] = !settings.notificacoes[key];
                toggle.classList.toggle('active', settings.notificacoes[key]);
                saveSettings();
            });
        }
    });

    // Channel toggles
    const channelToggles = document.querySelectorAll('.channel-option input');
    channelToggles.forEach(toggle => {
        const channel = toggle.getAttribute('data-channel');
        if (channel && settings.notificacoes.canais[channel] !== undefined) {
            toggle.checked = settings.notificacoes.canais[channel];
            toggle.addEventListener('change', () => {
                settings.notificacoes.canais[channel] = toggle.checked;
                saveSettings();
            });
        }
    });
}

/**
 * Initialize Appearance Settings
 */
function initAppearanceSettings() {
    // Theme options
    const themeOptions = document.querySelectorAll('.theme-option');
    themeOptions.forEach(option => {
        const theme = option.getAttribute('data-theme');

        // Set initial active
        if (theme === settings.aparencia.tema) {
            option.classList.add('active');
        }

        option.addEventListener('click', () => {
            themeOptions.forEach(o => o.classList.remove('active'));
            option.classList.add('active');

            settings.aparencia.tema = theme;
            document.documentElement.setAttribute('data-theme', theme);
            localStorage.setItem('theme', theme);
            saveSettings();
        });
    });

    // Color options
    const colorOptions = document.querySelectorAll('.color-option');
    colorOptions.forEach(option => {
        const color = option.getAttribute('data-color');

        if (color === settings.aparencia.corDestaque) {
            option.classList.add('active');
        }

        option.addEventListener('click', () => {
            colorOptions.forEach(o => o.classList.remove('active'));
            option.classList.add('active');

            settings.aparencia.corDestaque = color;
            // Would apply color change globally
            saveSettings();
        });
    });

    // Sidebar compact toggle
    const sidebarToggle = document.getElementById('toggleSidebarCompacta');
    if (sidebarToggle) {
        sidebarToggle.classList.toggle('active', settings.aparencia.sidebarCompacta);
        sidebarToggle.addEventListener('click', () => {
            settings.aparencia.sidebarCompacta = !settings.aparencia.sidebarCompacta;
            sidebarToggle.classList.toggle('active', settings.aparencia.sidebarCompacta);
            document.body.classList.toggle('sidebar-compact', settings.aparencia.sidebarCompacta);
            saveSettings();
        });
    }

    // Animations toggle
    const animationsToggle = document.getElementById('toggleAnimacoes');
    if (animationsToggle) {
        animationsToggle.classList.toggle('active', settings.aparencia.animacoes);
        animationsToggle.addEventListener('click', () => {
            settings.aparencia.animacoes = !settings.aparencia.animacoes;
            animationsToggle.classList.toggle('active', settings.aparencia.animacoes);
            document.body.classList.toggle('no-animations', !settings.aparencia.animacoes);
            saveSettings();
        });
    }
}

/**
 * Initialize Data Management
 */
function initDataManagement() {
    const exportBtn = document.getElementById('btnExportData');
    const importBtn = document.getElementById('btnImportData');
    const clearBtn = document.getElementById('btnClearData');

    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            // Would export data as CSV/JSON
            showToast('info', 'Exportação', 'Preparando arquivo para download...');
        });
    }

    if (importBtn) {
        importBtn.addEventListener('click', () => {
            // Would open file picker for import
            showToast('info', 'Importação', 'Selecione um arquivo CSV para importar.');
        });
    }

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            if (confirm('⚠️ ATENÇÃO: Esta ação é irreversível!\n\nTodos os dados de alunos serão removidos permanentemente.\n\nDeseja continuar?')) {
                showToast('warning', 'Dados removidos', 'Todos os dados de alunos foram removidos.');
            }
        });
    }
}

/**
 * Initialize Integrations
 */
function initIntegrations() {
    const connectBtns = document.querySelectorAll('.integration-connect-btn');

    connectBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const integration = btn.getAttribute('data-integration');
            showToast('info', 'Conectando', `Iniciando conexão com ${integration}...`);
        });
    });
}

/**
 * Show Toast Notification
 */
function showToast(type, title, message) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const icons = {
        success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22,4 12,14.01 9,11.01"/></svg>',
        warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
        error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
        info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
    };

    toast.innerHTML = `
        <div class="toast-icon">${icons[type]}</div>
        <div class="toast-content">
            <h4 class="toast-title">${title}</h4>
            <p class="toast-message">${message}</p>
        </div>
        <button class="toast-close">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
        </button>
    `;

    container.appendChild(toast);

    // Close button
    toast.querySelector('.toast-close').addEventListener('click', () => {
        toast.remove();
    });

    // Auto remove after 5 seconds
    setTimeout(() => {
        toast.remove();
    }, 5000);
}

export { settings, showToast };
