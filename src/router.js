/**
 * Simple Hash-based Router
 * Academia Lendária Dashboard
 */

// Available routes
const routes = {
    'dashboard': { title: 'Dashboard Onboarding', component: 'dashboard' },
    'relatorios': { title: 'Relatórios', component: 'relatorios' },
    'configuracoes': { title: 'Configurações', component: 'configuracoes' }
};

let currentRoute = 'dashboard';

/**
 * Initialize Router
 */
export function initRouter() {
    // Setup navigation links first
    setupNavLinks();

    // Handle initial route
    handleRouteChange();

    // Listen for hash changes
    window.addEventListener('hashchange', handleRouteChange);
}

/**
 * Navigate to a route
 */
export function navigate(route) {
    window.location.hash = route;
}

/**
 * Handle route change
 */
function handleRouteChange() {
    const hash = window.location.hash.slice(1) || 'dashboard';
    const route = routes[hash] || routes['dashboard'];

    currentRoute = hash;

    // Update page title
    document.title = `${route.title} | Academia Lendária`;

    // Update active nav item
    updateActiveNav(hash);

    // Show the correct page content
    showPageContent(hash);

    console.log(`📍 Route changed to: ${hash}`);
}

/**
 * Setup navigation links
 */
function setupNavLinks() {
    // Dashboard link
    const dashboardLink = document.getElementById('navDashboard');
    if (dashboardLink) {
        dashboardLink.addEventListener('click', (e) => {
            e.preventDefault();
            navigate('dashboard');
        });
    }

    // Relatórios link
    const relatoriosLink = document.getElementById('navRelatorios');
    if (relatoriosLink) {
        relatoriosLink.addEventListener('click', (e) => {
            e.preventDefault();
            navigate('relatorios');
        });
    }

    // Configurações link
    const configLink = document.getElementById('navConfiguracoes');
    if (configLink) {
        configLink.addEventListener('click', (e) => {
            e.preventDefault();
            navigate('configuracoes');
        });
    }
}

/**
 * Update active navigation item
 */
function updateActiveNav(route) {
    // Remove active from all nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });

    // Add active to current route
    if (route === 'dashboard') {
        document.getElementById('navDashboard')?.classList.add('active');
    } else if (route === 'relatorios') {
        document.getElementById('navRelatorios')?.classList.add('active');
    } else if (route === 'configuracoes') {
        document.getElementById('navConfiguracoes')?.classList.add('active');
    }
}

/**
 * Show page content based on route
 */
function showPageContent(route) {
    const dashboardContent = document.querySelector('.dashboard-content');
    const relatoriosContent = document.getElementById('relatoriosPage');
    const configuracoesContent = document.getElementById('configuracoesPage');

    console.log('📄 Showing page:', route);
    console.log('  Dashboard:', dashboardContent ? 'found' : 'NOT FOUND');
    console.log('  Relatórios:', relatoriosContent ? 'found' : 'NOT FOUND');
    console.log('  Configurações:', configuracoesContent ? 'found' : 'NOT FOUND');

    // Hide all pages
    if (dashboardContent) dashboardContent.style.display = 'none';
    if (relatoriosContent) relatoriosContent.style.display = 'none';
    if (configuracoesContent) configuracoesContent.style.display = 'none';

    // Show selected page
    switch (route) {
        case 'dashboard':
            if (dashboardContent) dashboardContent.style.display = 'flex';
            break;
        case 'relatorios':
            if (relatoriosContent) relatoriosContent.style.display = 'block';
            break;
        case 'configuracoes':
            if (configuracoesContent) configuracoesContent.style.display = 'block';
            break;
        default:
            if (dashboardContent) dashboardContent.style.display = 'flex';
    }
}

export { currentRoute };

