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

export function initI18n() {
    setupLanguageSelector();
    setLanguage(currentLang); // Ensure UI reflects saved language immediately
}

function setupLanguageSelector() {
    // Toggle Dropdown
    const selector = document.getElementById('languageSelector');
    const currentBtn = document.getElementById('languageCurrent');

    if (currentBtn && selector) {
        currentBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            selector.classList.toggle('open');
        });

        // Close when clicking outside
        document.addEventListener('click', () => {
            selector.classList.remove('open');
        });
    }

    // Language Options
    const options = document.querySelectorAll('.language-option');
    options.forEach(opt => {
        opt.addEventListener('click', (e) => {
            e.stopPropagation(); // Avoid double toggle
            const lang = e.currentTarget.dataset.lang;

            setLanguage(lang);

            // Close dropdown
            if (selector) selector.classList.remove('open');
        });
    });
}

export function setLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('appLang', lang); // Persist

    // Update Trigger UI (Flag and Text)
    const currentLangLabel = document.getElementById('currentLangLabel');
    const currentFlag = document.getElementById('currentFlag');
    const dropdownOptions = document.querySelectorAll('.language-option');

    // Update active state in dropdown
    dropdownOptions.forEach(opt => {
        if (opt.dataset.lang === lang) {
            opt.classList.add('active');

            // Sync flag to trigger if needed (optional complex SVG copy, or just hide/show if we had multiple imgs)
            // For now, simple text update. Full SVG copy is complex efficiently without cloning.
            // Let's just update text 'PT-BR' / 'EN-US'
            if (currentLangLabel) currentLangLabel.textContent = lang === 'pt-BR' ? 'PT-BR' : 'EN-US';

            // Update flag based on lang
            if (currentFlag) {
                // Simplest way: toggle visibility of predefined SVGs inside trigger? 
                // Or just replace innerHTML. Let's replace innerHTML from the clicked option's SVG
                const selectedFlag = opt.querySelector('svg');
                if (selectedFlag) currentFlag.innerHTML = selectedFlag.innerHTML;
                // Also update viewBox if different (US/BR flags might differ in ratio, but here looks same 36 24)
            }
        } else {
            opt.classList.remove('active');
        }
    });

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
