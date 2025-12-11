/**
 * Dashboard App
 * Academia Lendária Design System
 */

// Sample student data
const studentsData = [
    {
        id: 1,
        name: 'Ana Silva',
        phone: '(11) 99809-5081',
        initials: 'AS',
        color: '#C9B298', // Gold
        status: 'Empenhado',
        daysOnboarding: 39,
        followUps: 4,
        score: 71
    },
    {
        id: 2,
        name: 'Bruno Santos',
        phone: '(11) 98765-4321',
        initials: 'BS',
        color: '#30D158', // Green
        status: 'Engajado',
        daysOnboarding: 31,
        followUps: 1,
        score: 92
    },
    {
        id: 3,
        name: 'Carla Oliveira',
        phone: '(21) 99123-4567',
        initials: 'CO',
        color: '#FF9F0A', // Orange
        status: 'Travado',
        daysOnboarding: 45,
        followUps: 7,
        score: 38
    },
    {
        id: 4,
        name: 'Daniel Ferreira',
        phone: '(31) 98888-1234',
        initials: 'DF',
        color: '#FF453A', // Red
        status: 'Risco',
        daysOnboarding: 60,
        followUps: 12,
        score: 25
    },
    {
        id: 5,
        name: 'Elena Costa',
        phone: '(11) 97654-3210',
        initials: 'EC',
        color: '#0A84FF', // Blue
        status: 'Concluido',
        daysOnboarding: 28,
        followUps: 3,
        score: 100
    }
];

/**
 * Get score bar color based on value
 */
function getScoreColor(score) {
    if (score >= 80) return '#30D158'; // Green
    if (score >= 50) return '#FF9F0A'; // Orange
    return '#FF453A'; // Red
}

/**
 * Get status class for badge
 */
function getStatusClass(status) {
    const statusMap = {
        'Empenhado': 'empenhado',
        'Engajado': 'engajado',
        'Travado': 'travado',
        'Concluido': 'concluido',
        'Risco': 'risco'
    };
    return statusMap[status] || 'empenhado';
}

/**
 * Render students table
 */
function renderStudentsTable() {
    const tableBody = document.getElementById('studentsTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = studentsData.map(student => `
        <tr>
            <td>
                <div class="student-cell">
                    <div class="student-avatar" style="background-color: ${student.color}; color: #000;">
                        ${student.initials}
                    </div>
                    <div class="student-info">
                        <span class="student-name">${student.name}</span>
                        <span class="student-phone">${student.phone}</span>
                    </div>
                </div>
            </td>
            <td>
                <span class="status-badge ${getStatusClass(student.status)}">
                    ${student.status}
                </span>
            </td>
            <td>${student.daysOnboarding} dias</td>
            <td>${student.followUps}</td>
            <td>
                <div class="score-cell">
                    <div class="score-bar">
                        <div class="score-bar-fill" style="width: ${student.score}%; background-color: ${getScoreColor(student.score)}"></div>
                    </div>
                    <span class="score-value">${student.score}</span>
                </div>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn" title="Ver detalhes" data-student-id="${student.id}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                            <circle cx="12" cy="12" r="3"/>
                        </svg>
                    </button>
                    <button class="action-btn" title="Mais ações" data-student-id="${student.id}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="1"/>
                            <circle cx="19" cy="12" r="1"/>
                            <circle cx="5" cy="12" r="1"/>
                        </svg>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');

    // Add hover animation to rows
    const rows = tableBody.querySelectorAll('tr');
    rows.forEach((row, index) => {
        row.style.animationDelay = `${index * 50}ms`;
    });
}

/**
 * Initialize sidebar toggle functionality
 */
function initSidebarToggle() {
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');

    if (!menuToggle || !sidebar) return;

    // Create overlay element
    const overlay = document.createElement('div');
    overlay.className = 'overlay';
    document.body.appendChild(overlay);

    menuToggle.addEventListener('click', () => {
        sidebar.classList.toggle('open');
        overlay.classList.toggle('active');
    });

    overlay.addEventListener('click', () => {
        sidebar.classList.remove('open');
        overlay.classList.remove('active');
    });

    // Close on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && sidebar.classList.contains('open')) {
            sidebar.classList.remove('open');
            overlay.classList.remove('active');
        }
    });
}

/**
 * Update last update timestamp
 */
function updateTimestamp() {
    const lastUpdateEl = document.querySelector('.last-update');
    if (!lastUpdateEl) return;

    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');

    lastUpdateEl.textContent = `Última atualização: Hoje, ${hours}:${minutes}`;
}

/**
 * Add hover effects to metric cards
 */
function initMetricCardEffects() {
    const metricCards = document.querySelectorAll('.metric-card');

    metricCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-4px)';
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0)';
        });
    });
}

/**
 * Toast Notification Logic
 */
// Toast Notification Logic
const Toast = {
    container: null,
    init: function () {
        this.container = document.getElementById('toastContainer');
    },
    show: function (message, type = 'success') {
        if (!this.container) return;
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;

        // Simple icon markup
        let iconMarkup = '';
        if (type === 'success') iconMarkup = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
        else if (type === 'error') iconMarkup = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>';
        else iconMarkup = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>';

        toast.innerHTML = `
            <div class="toast-icon">${iconMarkup}</div>
            <div class="toast-content">
                <div class="toast-title">${type.charAt(0).toUpperCase() + type.slice(1)}</div>
                <div class="toast-message">${message}</div>
            </div>
        `;

        this.container.appendChild(toast);
        requestAnimationFrame(() => toast.classList.add('show'));

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 5000);
    }
};

/**
 * Initialize all dashboard components
 */
function initDashboard() {
    // Initialize charts
    if (typeof initActivityChart === 'function') initActivityChart();
    if (typeof initStatusChart === 'function') initStatusChart();

    // Initialize table
    renderStudentsTable();

    // Initialize effects
    initMetricCardEffects();

    // Initialize Digital Brain
    if (window.NeuralNetwork) window.NeuralNetwork.init();

    // Initialize Command Palette
    if (typeof initCommandPalette === 'function') initCommandPalette();
    else initCommandPaletteLocal();

    // Initialize Toasts
    Toast.init();

    // Demonstrate Toast
    setTimeout(() => {
        Toast.show('Sistema "Lendário" carregado com sucesso!', 'success');
    }, 1000);

    // Update timestamp
    updateTimestamp();

    console.log('Dashboard initialized successfully!');
}

/* --- Local Component Logic --- */

function initCommandPaletteLocal() {
    const overlay = document.getElementById('commandPaletteOverlay');
    const input = document.getElementById('commandInput');

    if (!overlay || !input) return;

    // Toggle with Cmd+K or Ctrl+K
    document.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
            e.preventDefault();
            togglePalette();
        }

        if (e.key === 'Escape' && overlay.classList.contains('active')) {
            closePalette();
        }
    });

    // Close when clicking outside
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            closePalette();
        }
    });

    function togglePalette() {
        if (overlay.classList.contains('active')) {
            closePalette();
        } else {
            openPalette();
        }
    }

    function openPalette() {
        overlay.classList.add('active');
        setTimeout(() => input.focus(), 50);
    }

    function closePalette() {
        overlay.classList.remove('active');
    }
}

const ToastLocal = {
    container: null,
    init: function () {
        this.container = document.getElementById('toastContainer');
    },
    show: function (message, type = 'success') {
        if (!this.container) return;
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;

        let iconMarkup = type === 'success' ? '✓' : (type === 'error' ? '✕' : 'ℹ');

        // Use SVG if possible
        if (type === 'success') iconMarkup = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
        if (type === 'error') iconMarkup = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>';

        toast.innerHTML = `
            <div class="toast-icon">${iconMarkup}</div>
            <div class="toast-content">
                <div class="toast-title">${type.charAt(0).toUpperCase() + type.slice(1)}</div>
                <div class="toast-message">${message}</div>
            </div>
        `;

        this.container.appendChild(toast);
        requestAnimationFrame(() => toast.classList.add('show'));

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 5000);
    }
};

// Expose globally
window.Toast = ToastLocal;

// Export Toast for global usage if needed
window.Toast = Toast;

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', initDashboard);
