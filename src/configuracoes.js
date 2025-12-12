/**
 * Configurações Page Module
 * Handles settings and configurations
 */

/**
 * Initialize the configurations page
 */
export function initConfiguracoesPage() {
    console.log('📋 Configurações page initialized');

    // Get settings form elements
    const settingsForm = document.getElementById('settingsForm');
    const themeToggle = document.getElementById('themeToggle');
    const languageSelect = document.getElementById('languageSelect');
    const notificationsToggle = document.getElementById('notificationsToggle');

    // Load saved settings
    loadSettings();

    // Handle settings form submission
    if (settingsForm) {
        settingsForm.addEventListener('submit', (e) => {
            e.preventDefault();
            saveSettings();
        });
    }

    // Handle theme toggle
    if (themeToggle) {
        themeToggle.addEventListener('change', () => {
            toggleTheme(themeToggle.checked);
        });
    }

    // Handle language change
    if (languageSelect) {
        languageSelect.addEventListener('change', () => {
            changeLanguage(languageSelect.value);
        });
    }
}

/**
 * Load saved settings from localStorage
 */
function loadSettings() {
    const settings = JSON.parse(localStorage.getItem('aurora_settings') || '{}');

    // Apply theme
    if (settings.darkMode !== undefined) {
        document.body.classList.toggle('dark-mode', settings.darkMode);
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) themeToggle.checked = settings.darkMode;
    }

    // Apply language
    if (settings.language) {
        const languageSelect = document.getElementById('languageSelect');
        if (languageSelect) languageSelect.value = settings.language;
    }

    // Apply notifications
    if (settings.notifications !== undefined) {
        const notificationsToggle = document.getElementById('notificationsToggle');
        if (notificationsToggle) notificationsToggle.checked = settings.notifications;
    }
}

/**
 * Save settings to localStorage
 */
function saveSettings() {
    const settings = {
        darkMode: document.getElementById('themeToggle')?.checked ?? true,
        language: document.getElementById('languageSelect')?.value ?? 'pt-BR',
        notifications: document.getElementById('notificationsToggle')?.checked ?? true,
        updatedAt: new Date().toISOString()
    };

    localStorage.setItem('aurora_settings', JSON.stringify(settings));

    // Show success message
    showSettingsToast('Configurações salvas com sucesso!', 'success');
}

/**
 * Toggle dark/light theme
 */
function toggleTheme(isDark) {
    document.body.classList.toggle('dark-mode', isDark);

    const settings = JSON.parse(localStorage.getItem('aurora_settings') || '{}');
    settings.darkMode = isDark;
    localStorage.setItem('aurora_settings', JSON.stringify(settings));
}

/**
 * Change application language
 */
function changeLanguage(lang) {
    const settings = JSON.parse(localStorage.getItem('aurora_settings') || '{}');
    settings.language = lang;
    localStorage.setItem('aurora_settings', JSON.stringify(settings));

    // Trigger language change event
    window.dispatchEvent(new CustomEvent('languageChange', { detail: { language: lang } }));
}

/**
 * Show toast notification in settings page
 */
function showSettingsToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `settings-toast ${type}`;
    toast.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">×</button>
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

export { loadSettings, saveSettings };
