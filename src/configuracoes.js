/**
 * Configurações Page Module
 * Handles settings navigation and all settings functionality
 */

// Settings state
let activeSection = 'sectionGeral';
let settings = {
    geral: {
        dashboardName: 'Dashboard Onboarding',
        timezone: 'America/Sao_Paulo',
        autoRefresh: '5',
        dateFormat: 'DD/MM/YYYY'
    },
    notificacoes: {
        alunoTravado: true,
        alunoRisco: true,
        novoAluno: false,
        alunoIntegrado: true,
        followupPendente: true,
        relatorioSemanal: true,
        channels: {
            email: true,
            whatsapp: true,
            push: false
        }
    },
    aparencia: {
        theme: 'dark',
        accentColor: 'gold',
        sidebarCompact: false,
        animations: true,
        fontSize: 'medium'
    }
};

/**
 * Initialize the configurations page
 */
export function initConfiguracoesPage() {
    console.log('📋 Configurações page initialized');

    // Load saved settings from localStorage
    loadSettings();

    // Setup navigation
    setupSettingsNavigation();

    // Initialize all sections
    initGeralSection();
    initNotificacoesSection();
    initIntegracoesSection();
    initAparenciaSection();
    initDadosSection();

    // Show initial section
    showSection(activeSection);
}

/**
 * Setup settings sidebar navigation
 */
function setupSettingsNavigation() {
    const navItems = document.querySelectorAll('.settings-nav-item');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const sectionId = item.getAttribute('data-section');
            if (sectionId) {
                // Update active state
                navItems.forEach(nav => nav.classList.remove('active'));
                item.classList.add('active');

                // Show the section
                showSection(sectionId);
                activeSection = sectionId;
            }
        });
    });
}

/**
 * Show a specific section
 */
function showSection(sectionId) {
    // Hide all sections
    const sections = document.querySelectorAll('.settings-section');
    sections.forEach(section => {
        section.style.display = 'none';
    });

    // Show the selected section
    const activeSection = document.getElementById(sectionId);
    if (activeSection) {
        activeSection.style.display = 'block';
    }
}

/**
 * Load saved settings from localStorage
 */
export function loadSettings() {
    const saved = localStorage.getItem('aurora_settings');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            settings = { ...settings, ...parsed };
        } catch (e) {
            console.warn('Failed to parse saved settings');
        }
    }
}

/**
 * Save settings to localStorage
 */
export function saveSettings() {
    localStorage.setItem('aurora_settings', JSON.stringify(settings));
    showToast('Configurações salvas com sucesso!', 'success');
}

/**
 * Show toast notification
 */
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            ${type === 'success'
            ? '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>'
            : '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>'
        }
        </svg>
        <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('toast-exit');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ============================================
// SECTION: GERAL
// ============================================
function initGeralSection() {
    const dashboardNameInput = document.getElementById('settingDashboardName');
    const timezoneSelect = document.getElementById('settingTimezone');
    const autoRefreshSelect = document.getElementById('settingAutoRefresh');
    const dateFormatSelect = document.getElementById('settingDateFormat');
    const saveBtn = document.getElementById('btnSaveGeral');
    const resetBtn = document.getElementById('btnResetGeral');

    // Load current values
    if (dashboardNameInput) dashboardNameInput.value = settings.geral.dashboardName;
    if (timezoneSelect) timezoneSelect.value = settings.geral.timezone;
    if (autoRefreshSelect) autoRefreshSelect.value = settings.geral.autoRefresh;
    if (dateFormatSelect) dateFormatSelect.value = settings.geral.dateFormat;

    // Save button handler
    if (saveBtn) {
        saveBtn.addEventListener('click', () => {
            settings.geral.dashboardName = dashboardNameInput?.value || 'Dashboard Onboarding';
            settings.geral.timezone = timezoneSelect?.value || 'America/Sao_Paulo';
            settings.geral.autoRefresh = autoRefreshSelect?.value || '5';
            settings.geral.dateFormat = dateFormatSelect?.value || 'DD/MM/YYYY';
            saveSettings();
        });
    }

    // Reset button handler
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            const defaults = {
                dashboardName: 'Dashboard Onboarding',
                timezone: 'America/Sao_Paulo',
                autoRefresh: '5min',
                dateFormat: 'DD/MM/YYYY'
            };
            if (dashboardNameInput) dashboardNameInput.value = defaults.dashboardName;
            if (timezoneSelect) timezoneSelect.value = defaults.timezone;
            if (autoRefreshSelect) autoRefreshSelect.value = defaults.autoRefresh;
            if (dateFormatSelect) dateFormatSelect.value = defaults.dateFormat;
            showToast('Configurações gerais restauradas', 'info');
        });
    }
}

// ============================================
// SECTION: NOTIFICAÇÕES
// ============================================
function initNotificacoesSection() {
    // Setup toggle switches for notifications
    const toggles = {
        'toggleAlunoTravado': 'alunoTravado',
        'toggleAlunoRisco': 'alunoRisco',
        'toggleNovoAluno': 'novoAluno',
        'toggleAlunoIntegrado': 'alunoIntegrado',
        'toggleFollowupPendente': 'followupPendente',
        'toggleRelatorioSemanal': 'relatorioSemanal'
    };

    Object.entries(toggles).forEach(([elementId, settingKey]) => {
        const toggle = document.getElementById(elementId);
        if (toggle) {
            // Set initial state
            toggle.checked = settings.notificacoes[settingKey];
            updateToggleUI(toggle);

            // Add event listener
            toggle.addEventListener('change', () => {
                settings.notificacoes[settingKey] = toggle.checked;
                updateToggleUI(toggle);
            });
        }
    });

    // Setup channel toggles
    const channelCards = document.querySelectorAll('.channel-card');
    channelCards.forEach(card => {
        const channelId = card.getAttribute('data-channel');
        const checkbox = card.querySelector('input[type="checkbox"]');

        if (checkbox && channelId) {
            checkbox.checked = settings.notificacoes.channels[channelId] || false;
            card.classList.toggle('active', checkbox.checked);

            checkbox.addEventListener('change', () => {
                settings.notificacoes.channels[channelId] = checkbox.checked;
                card.classList.toggle('active', checkbox.checked);
            });
        }
    });

    // Save button
    const saveBtn = document.getElementById('btnSaveNotificacoes');
    if (saveBtn) {
        saveBtn.addEventListener('click', saveSettings);
    }

    // Reset button
    const resetBtn = document.getElementById('btnResetNotificacoes');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            // Reset all toggles to defaults
            const defaults = {
                alunoTravado: true,
                alunoRisco: true,
                novoAluno: false,
                alunoIntegrado: true,
                followupPendente: true,
                relatorioSemanal: true
            };
            Object.entries(toggles).forEach(([elementId, settingKey]) => {
                const toggle = document.getElementById(elementId);
                if (toggle) {
                    toggle.classList.toggle('active', defaults[settingKey]);
                    settings.notificacoes[settingKey] = defaults[settingKey];
                }
            });
            showToast('Notificações restauradas aos padrões', 'info');
        });
    }
}

function updateToggleUI(toggle) {
    const wrapper = toggle.closest('.toggle-wrapper');
    if (wrapper) {
        wrapper.classList.toggle('active', toggle.checked);
    }
}

// ============================================
// SECTION: INTEGRAÇÕES
// ============================================
function initIntegracoesSection() {
    const integrationCards = document.querySelectorAll('.integration-card');

    integrationCards.forEach(card => {
        const connectBtn = card.querySelector('.btn-connect');
        const disconnectBtn = card.querySelector('.btn-disconnect');
        const configureBtn = card.querySelector('.btn-configure');
        const integrationId = card.getAttribute('data-integration');

        if (connectBtn) {
            connectBtn.addEventListener('click', () => {
                handleConnect(integrationId, card);
            });
        }

        if (disconnectBtn) {
            disconnectBtn.addEventListener('click', () => {
                handleDisconnect(integrationId, card);
            });
        }

        if (configureBtn) {
            configureBtn.addEventListener('click', () => {
                handleConfigure(integrationId);
            });
        }
    });
}

function handleConnect(integrationId, card) {
    console.log('Conectando:', integrationId);
    showToast(`Conectando ${integrationId}...`, 'info');

    // Simulate connection
    setTimeout(() => {
        card.classList.add('connected');
        const status = card.querySelector('.integration-status');
        if (status) {
            status.textContent = 'Conectado';
            status.classList.add('connected');
        }
        showToast(`${integrationId} conectado com sucesso!`, 'success');
    }, 1500);
}

function handleDisconnect(integrationId, card) {
    console.log('Desconectando:', integrationId);

    card.classList.remove('connected');
    const status = card.querySelector('.integration-status');
    if (status) {
        status.textContent = 'Desconectado';
        status.classList.remove('connected');
    }
    showToast(`${integrationId} desconectado`, 'info');
}

function handleConfigure(integrationId) {
    console.log('Configurando:', integrationId);
    showToast(`Abrindo configurações de ${integrationId}...`, 'info');
}

// ============================================
// SECTION: APARÊNCIA
// ============================================
function initAparenciaSection() {
    // Theme selector
    const themeOptions = document.querySelectorAll('.theme-option');
    themeOptions.forEach(option => {
        const theme = option.getAttribute('data-theme');

        // Set initial active state
        if (theme === settings.aparencia.theme) {
            option.classList.add('active');
        }

        option.addEventListener('click', () => {
            themeOptions.forEach(opt => opt.classList.remove('active'));
            option.classList.add('active');
            settings.aparencia.theme = theme;
            applyTheme(theme);
        });
    });

    // Accent color selector
    const colorOptions = document.querySelectorAll('.color-option');
    colorOptions.forEach(option => {
        const color = option.getAttribute('data-color');

        if (color === settings.aparencia.accentColor) {
            option.classList.add('active');
        }

        option.addEventListener('click', () => {
            colorOptions.forEach(opt => opt.classList.remove('active'));
            option.classList.add('active');
            settings.aparencia.accentColor = color;
        });
    });

    // Font size selector
    const fontSizeSelect = document.getElementById('settingFontSize');
    if (fontSizeSelect) {
        fontSizeSelect.value = settings.aparencia.fontSize;
        fontSizeSelect.addEventListener('change', () => {
            settings.aparencia.fontSize = fontSizeSelect.value;
        });
    }

    // Sidebar compact toggle
    const sidebarCompactToggle = document.getElementById('toggleSidebarCompact');
    if (sidebarCompactToggle) {
        sidebarCompactToggle.checked = settings.aparencia.sidebarCompact;
        sidebarCompactToggle.addEventListener('change', () => {
            settings.aparencia.sidebarCompact = sidebarCompactToggle.checked;
        });
    }

    // Animations toggle
    const animationsToggle = document.getElementById('toggleAnimations');
    if (animationsToggle) {
        animationsToggle.checked = settings.aparencia.animations;
        animationsToggle.addEventListener('change', () => {
            settings.aparencia.animations = animationsToggle.checked;
            document.body.classList.toggle('no-animations', !animationsToggle.checked);
        });
    }

    // Save button
    const saveBtn = document.getElementById('btnSaveAparencia');
    if (saveBtn) {
        saveBtn.addEventListener('click', saveSettings);
    }

    // Reset defaults button
    const resetBtn = document.getElementById('btnResetAparencia');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            settings.aparencia = {
                theme: 'dark',
                accentColor: 'gold',
                sidebarCompact: false,
                animations: true,
                fontSize: 'medium'
            };
            applyTheme('dark');
            showToast('Aparência restaurada aos padrões', 'info');
            // Reinitialize UI
            initAparenciaSection();
        });
    }
}

function applyTheme(theme) {
    if (theme === 'system') {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    } else {
        document.documentElement.setAttribute('data-theme', theme);
    }
}

// ============================================
// SECTION: DADOS
// ============================================
function initDadosSection() {
    // Export buttons
    const exportCsvBtn = document.getElementById('exportCsvBtn');
    const exportJsonBtn = document.getElementById('exportJsonBtn');
    const exportExcelBtn = document.getElementById('exportExcelBtn');

    if (exportCsvBtn) {
        exportCsvBtn.addEventListener('click', () => handleExport('csv'));
    }
    if (exportJsonBtn) {
        exportJsonBtn.addEventListener('click', () => handleExport('json'));
    }
    if (exportExcelBtn) {
        exportExcelBtn.addEventListener('click', () => handleExport('xlsx'));
    }

    // Import file input
    const importInput = document.getElementById('importFileInput');
    if (importInput) {
        importInput.addEventListener('change', (e) => {
            if (e.target.files[0]) {
                handleImport(e.target.files[0]);
            }
        });
    }

    // Backup button
    const backupBtn = document.getElementById('backupNowBtn');
    if (backupBtn) {
        backupBtn.addEventListener('click', handleBackup);
    }

    // Clear data button
    const clearDataBtn = document.getElementById('clearDataBtn');
    if (clearDataBtn) {
        clearDataBtn.addEventListener('click', () => {
            showDeleteConfirmModal();
        });
    }
}

async function handleExport(format) {
    showToast(`Exportando dados em ${format.toUpperCase()}...`, 'info');

    // Simulate export
    setTimeout(() => {
        showToast(`Dados exportados em ${format.toUpperCase()} com sucesso!`, 'success');
    }, 2000);
}

async function handleImport(file) {
    showToast(`Importando ${file.name}...`, 'info');

    // Simulate import
    setTimeout(() => {
        showToast('Dados importados com sucesso!', 'success');
    }, 2000);
}

async function handleBackup() {
    showToast('Iniciando backup...', 'info');

    // Simulate backup
    setTimeout(() => {
        const backupStatus = document.getElementById('lastBackupTime');
        if (backupStatus) {
            const now = new Date();
            backupStatus.textContent = `Hoje, ${now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
        }
        showToast('Backup concluído com sucesso!', 'success');
    }, 2000);
}

function showDeleteConfirmModal() {
    const modal = document.getElementById('deleteConfirmModal');
    if (modal) {
        modal.classList.add('show');

        const confirmInput = modal.querySelector('#deleteConfirmInput');
        const confirmBtn = modal.querySelector('#confirmDeleteBtn');
        const cancelBtn = modal.querySelector('#cancelDeleteBtn');

        if (confirmInput) {
            confirmInput.value = '';
            confirmInput.addEventListener('input', () => {
                if (confirmBtn) {
                    confirmBtn.disabled = confirmInput.value !== 'CONFIRMAR';
                }
            });
        }

        if (confirmBtn) {
            confirmBtn.disabled = true;
            confirmBtn.onclick = () => {
                if (confirmInput?.value === 'CONFIRMAR') {
                    handleDeleteAllData();
                    modal.classList.remove('show');
                }
            };
        }

        if (cancelBtn) {
            cancelBtn.onclick = () => {
                modal.classList.remove('show');
            };
        }
    }
}

function handleDeleteAllData() {
    showToast('Todos os dados foram removidos.', 'info');
}
