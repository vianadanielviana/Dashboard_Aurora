export const translations = {
    'pt-BR': {
        sidebar: {
            main: 'PRINCIPAL',
            analysis: 'ANÁLISE',
            system: 'SISTEMA',
            dashboard: 'Dashboard',
            alunos: 'Alunos',
            relatorios: 'Relatórios',
            configuracoes: 'Configurações',
            settings: 'Configurações'
        },
        header: {
            dashboard_title: 'Dashboard Onboarding',
            relatorios_title: 'Relatórios',
            relatorios_subtitle: 'Análise detalhada do desempenho de onboarding',
            last_update: 'Última atualização: Hoje'
        },
        dashboard: {
            total_alunos: 'Total de Alunos',
            taxa_engajamento: 'Taxa de Engajamento',
            alunos_travados: 'Alunos Travados',
            atividades_onboarding: 'Atividades de Onboarding',
            distribuicao_status: 'Distribuição por Status',
            ultimos_alunos: 'Últimos Alunos',
            ver_todos: 'Ver todos',
            filtros: {
                pesquisar: 'Pesquisar alunos...',
                status: 'Status',
                ordenar: 'Ordenar por'
            }
        },
        relatorios: {
            periodo: {
                dias_7: '7 dias',
                dias_15: '15 dias',
                dias_30: '30 dias',
                dias_90: '90 dias',
                personalizado: 'Personalizado',
                ultimos_30: 'Últimos 30 dias'
            },
            metrics: {
                total_onboarded: 'Total de Alunos Onboardeados',
                tempo_medio: 'Tempo Médio de Onboarding',
                taxa_conclusao: 'Taxa de Conclusão',
                risco: 'Alunos em Risco'
            },
            charts: {
                evolucao: 'Evolução do Onboarding',
                funil: 'Funil de Onboarding',
                performance: 'Performance Semanal',
                integrados: 'Integrados',
                engajados: 'Engajados',
                travados: 'Travados',
                cadastrados: 'Cadastrados',
                empenhados: 'Empenhados'
            },
            table: {
                semana: 'Semana',
                novos: 'Novos Alunos',
                integrados: 'Integrados',
                conversao: 'Taxa Conversão',
                tempo: 'Tempo Médio',
                tendencia: 'Tendência'
            },
            export_pdf: 'Exportar PDF'
        }
    },
    'en-US': {
        sidebar: {
            main: 'MAIN',
            analysis: 'ANALYSIS',
            system: 'SYSTEM',
            dashboard: 'Dashboard',
            alunos: 'Students',
            relatorios: 'Reports',
            configuracoes: 'Settings',
            settings: 'Settings'
        },
        header: {
            dashboard_title: 'Onboarding Dashboard',
            relatorios_title: 'Reports',
            relatorios_subtitle: 'Detailed onboarding performance analysis',
            last_update: 'Last update: Today'
        },
        dashboard: {
            total_alunos: 'Total Students',
            taxa_engajamento: 'Engagement Rate',
            alunos_travados: 'Stuck Students',
            atividades_onboarding: 'Onboarding Activities',
            distribuicao_status: 'Status Distribution',
            ultimos_alunos: 'Recent Students',
            ver_todos: 'View all',
            filtros: {
                pesquisar: 'Search students...',
                status: 'Status',
                ordenar: 'Sort by'
            }
        },
        relatorios: {
            periodo: {
                dias_7: '7 days',
                dias_15: '15 days',
                dias_30: '30 days',
                dias_90: '90 days',
                personalizado: 'Custom',
                ultimos_30: 'Last 30 days'
            },
            metrics: {
                total_onboarded: 'Total Onboarded Students',
                tempo_medio: 'Avg. Onboarding Time',
                taxa_conclusao: 'Completion Rate',
                risco: 'At Risk Students'
            },
            charts: {
                evolucao: 'Onboarding Evolution',
                funil: 'Onboarding Funnel',
                performance: 'Weekly Performance',
                integrados: 'Integrated',
                engajados: 'Engaged',
                travados: 'Stuck',
                cadastrados: 'Registered',
                empenhados: 'Committed'
            },
            table: {
                semana: 'Week',
                novos: 'New Students',
                integrados: 'Integrated',
                conversao: 'Conv. Rate',
                tempo: 'Avg. Time',
                tendencia: 'Trend'
            },
            export_pdf: 'Export PDF'
        }
    }
};

let currentLang = localStorage.getItem('appRange') || 'pt-BR';

// SVG Flags Constants
const FLAGS = {
    'pt-BR': `<rect width="36" height="24" fill="#009739" /><polygon points="18,2 34,12 18,22 2,12" fill="#FEDD00" /><circle cx="18" cy="12" r="6" fill="#002776" /><path d="M12 11.5 Q18 15, 24 11.5" fill="none" stroke="#fff" stroke-width="1" />`,
    'en-US': `<rect width="36" height="24" fill="#B22234" /><rect y="1.85" width="36" height="1.85" fill="#fff" /><rect y="5.54" width="36" height="1.85" fill="#fff" /><rect y="9.23" width="36" height="1.85" fill="#fff" /><rect y="12.92" width="36" height="1.85" fill="#fff" /><rect y="16.62" width="36" height="1.85" fill="#fff" /><rect y="20.31" width="36" height="1.85" fill="#fff" /><rect width="14.4" height="12.92" fill="#3C3B6E" /><g fill="#fff"><circle cx="2.4" cy="1.5" r="0.6" /><circle cx="4.8" cy="1.5" r="0.6" /><circle cx="7.2" cy="1.5" r="0.6" /><circle cx="9.6" cy="1.5" r="0.6" /><circle cx="12" cy="1.5" r="0.6" /><circle cx="1.2" cy="3" r="0.6" /><circle cx="3.6" cy="3" r="0.6" /><circle cx="6" cy="3" r="0.6" /><circle cx="8.4" cy="3" r="0.6" /><circle cx="10.8" cy="3" r="0.6" /><circle cx="13.2" cy="3" r="0.6" /></g>`
};

export function initI18n() {
    setupLanguageSelector();
    setLanguage(currentLang); // Ensure UI reflects saved language immediately
}

function setupLanguageSelector() {
    const trigger = document.getElementById('languageButton');
    const dropdown = document.getElementById('languageDropdown');

    if (trigger && dropdown) {
        // Toggle Dropdown
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
            trigger.setAttribute('aria-expanded', !isExpanded);
            dropdown.classList.toggle('show');
        });

        // Close when clicking outside
        document.addEventListener('click', (e) => {
            if (!trigger.contains(e.target) && !dropdown.contains(e.target)) {
                dropdown.classList.remove('show');
                trigger.setAttribute('aria-expanded', 'false');
            }
        });
    }

    // Language Options Selection
    const options = document.querySelectorAll('.language-option');
    options.forEach(opt => {
        opt.addEventListener('click', (e) => {
            e.stopPropagation();
            const lang = opt.dataset.lang;
            if (lang) {
                setLanguage(lang);
                // Close dropdown
                if (dropdown) {
                    dropdown.classList.remove('show');
                    if (trigger) trigger.setAttribute('aria-expanded', 'false');
                }
            }
        });
    });
}

export function setLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('appLang', lang); // Persist

    // Update Trigger UI (Flag and Text)
    const currentLangLabel = document.getElementById('currentLangLabel');
    const currentFlag = document.getElementById('currentFlag');

    if (currentLangLabel) {
        currentLangLabel.textContent = lang === 'pt-BR' ? 'Português (BR)' : 'English (US)';
    }

    if (currentFlag && FLAGS[lang]) {
        currentFlag.innerHTML = FLAGS[lang];
    }

    const t = translations[lang];
    if (!t) return;

    // Helper to set text content
    const set = (selector, value) => {
        const els = document.querySelectorAll(selector);
        els.forEach(el => {
            if (el) el.textContent = value;
        });
    };

    // --- Sidebar ---
    set('[data-i18n="sidebar.main"]', t.sidebar.main);
    set('[data-i18n="sidebar.analysis"]', t.sidebar.analysis);
    set('[data-i18n="sidebar.system"]', t.sidebar.system);
    set('[data-i18n="sidebar.dashboard"]', t.sidebar.dashboard);
    set('[data-i18n="sidebar.alunos"]', t.sidebar.alunos);
    set('[data-i18n="sidebar.relatorios"]', t.sidebar.relatorios);
    set('[data-i18n="sidebar.configuracoes"]', t.sidebar.configuracoes);
    set('[data-i18n="sidebar.settings"]', t.sidebar.settings);

    // --- Header ---
    set('[data-i18n="header.dashboard_title"]', t.header.dashboard_title);
    set('[data-i18n="header.relatorios_title"]', t.header.relatorios_title);
    set('[data-i18n="header.relatorios_subtitle"]', t.header.relatorios_subtitle);

    // --- Dashboard ---
    set('[data-i18n="dashboard.total_alunos"]', t.dashboard.total_alunos);
    set('[data-i18n="dashboard.taxa_engajamento"]', t.dashboard.taxa_engajamento);
    set('[data-i18n="dashboard.alunos_travados"]', t.dashboard.alunos_travados);
    set('[data-i18n="dashboard.atividades_onboarding"]', t.dashboard.atividades_onboarding);
    set('[data-i18n="dashboard.distribuicao_status"]', t.dashboard.distribuicao_status);
    set('[data-i18n="dashboard.ultimos_alunos"]', t.dashboard.ultimos_alunos);
    set('[data-i18n="dashboard.ver_todos"]', t.dashboard.ver_todos);

    // Placeholders
    const searchInput = document.getElementById('tableSearch');
    if (searchInput) searchInput.placeholder = t.dashboard.filtros.pesquisar;

    // --- Relatórios ---
    set('[data-i18n="relatorios.periodo.dias_7"]', t.relatorios.periodo.dias_7);
    set('[data-i18n="relatorios.periodo.dias_15"]', t.relatorios.periodo.dias_15);
    set('[data-i18n="relatorios.periodo.dias_30"]', t.relatorios.periodo.dias_30);
    set('[data-i18n="relatorios.periodo.dias_90"]', t.relatorios.periodo.dias_90);
    set('[data-i18n="relatorios.periodo.personalizado"]', t.relatorios.periodo.personalizado);

    const ultimos30Btn = document.querySelector('.btn-secondary');
    if (ultimos30Btn) {
        // Preserve icon, update text
        const icon1 = ultimos30Btn.children[0]?.outerHTML || '';
        const icon2 = ultimos30Btn.children[1]?.outerHTML || ''; // Wait, check structure
        // Safer to just update text node if mixed
    }

    set('[data-i18n="relatorios.metrics.total_onboarded"]', t.relatorios.metrics.total_onboarded);
    set('[data-i18n="relatorios.metrics.tempo_medio"]', t.relatorios.metrics.tempo_medio);
    set('[data-i18n="relatorios.metrics.taxa_conclusao"]', t.relatorios.metrics.taxa_conclusao);
    set('[data-i18n="relatorios.metrics.risco"]', t.relatorios.metrics.risco);

    set('[data-i18n="relatorios.charts.evolucao"]', t.relatorios.charts.evolucao);
    set('[data-i18n="relatorios.charts.funil"]', t.relatorios.charts.funil);
    set('[data-i18n="relatorios.charts.performance"]', t.relatorios.charts.performance);

    // Table Headers
    set('[data-i18n="relatorios.table.semana"]', t.relatorios.table.semana);
    set('[data-i18n="relatorios.table.novos"]', t.relatorios.table.novos);
    set('[data-i18n="relatorios.table.integrados"]', t.relatorios.table.integrados);
    set('[data-i18n="relatorios.table.conversao"]', t.relatorios.table.conversao);
    set('[data-i18n="relatorios.table.tempo"]', t.relatorios.table.tempo);
    set('[data-i18n="relatorios.table.tendencia"]', t.relatorios.table.tendencia);

    // Export button (mixed content handling)
    const exportBtn = document.querySelector('button[onclick="exportReportPDF()"]');
    if (exportBtn) {
        // Keep icon
        const svg = exportBtn.querySelector('svg');
        if (svg) {
            exportBtn.innerHTML = '';
            exportBtn.appendChild(svg);
            exportBtn.appendChild(document.createTextNode(' ' + t.relatorios.export_pdf));
        }
    }

    console.log(`Language set to ${lang}`);
}
