/**
 * Dashboard App - ES6 Module
 * Academia Lendária Design System
 */

import { getStudents, subscribeToUpdates } from './supabase.js';

/**
 * Get score bar color based on value
 */
function getScoreColor(score) {
    if (score >= 80) return '#30D158';
    if (score >= 50) return '#FF9F0A';
    return '#FF453A';
}

/**
 * Get status class for badge
 */
function getStatusClass(status) {
    const statusMap = {
        'empenhado': 'empenhado',
        'engajado': 'engajado',
        'travado': 'travado',
        'concluido': 'concluido',
        'risco': 'risco'
    };
    return statusMap[status?.toLowerCase()] || 'empenhado';
}

/**
 * Get initials from name
 */
function getInitials(name) {
    return name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
}

/**
 * Get avatar color based on status
 */
function getAvatarColor(status) {
    const colorMap = {
        'empenhado': '#C9B298',
        'engajado': '#30D158',
        'travado': '#FFD60A',
        'risco': '#FF453A',
        'concluido': '#0A84FF'
    };
    return colorMap[status?.toLowerCase()] || '#C9B298';
}

/**
 * Render students table
 */
async function renderStudentsTable() {
    const tableBody = document.getElementById('studentsTableBody');
    if (!tableBody) return;

    const students = await getStudents();

    tableBody.innerHTML = students.map(student => `
        <tr>
            <td>
                <div class="student-cell">
                    <div class="student-avatar" style="background-color: ${getAvatarColor(student.status)}; color: #000;">
                        ${getInitials(student.name)}
                    </div>
                    <div class="student-info">
                        <span class="student-name">${student.name}</span>
                        <span class="student-phone">${student.email || ''}</span>
                    </div>
                </div>
            </td>
            <td>
                <span class="status-badge ${getStatusClass(student.status)}">
                    ${student.status ? student.status.charAt(0).toUpperCase() + student.status.slice(1) : 'N/A'}
                </span>
            </td>
            <td>${student.onboarding_days || 0} dias</td>
            <td>${student.follow_ups || 0}</td>
            <td>
                <div class="score-cell">
                    <div class="score-bar">
                        <div class="score-bar-fill" style="width: ${student.score || 0}%; background-color: ${getScoreColor(student.score || 0)}"></div>
                    </div>
                    <span class="score-value">${student.score || 0}</span>
                </div>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn view-details-btn" title="Ver detalhes" data-student-id="${student.id}">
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

    // Add animation delay
    const rows = tableBody.querySelectorAll('tr');
    rows.forEach((row, index) => {
        row.style.animationDelay = `${index * 50}ms`;
    });
}

/**
 * Initialize sidebar toggle
 */
function initSidebarToggle() {
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');
    if (!menuToggle || !sidebar) return;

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

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && sidebar.classList.contains('open')) {
            sidebar.classList.remove('open');
            overlay.classList.remove('active');
        }
    });
}

/**
 * Update timestamp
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
 * Initialize metric card hover effects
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
 * Initialize command palette
 */
function initCommandPalette() {
    const overlay = document.getElementById('commandPaletteOverlay');
    const input = document.getElementById('commandInput');
    if (!overlay || !input) return;

    document.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
            e.preventDefault();
            overlay.classList.toggle('active');
            if (overlay.classList.contains('active')) {
                setTimeout(() => input.focus(), 50);
            }
        }
        if (e.key === 'Escape' && overlay.classList.contains('active')) {
            overlay.classList.remove('active');
        }
    });

    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            overlay.classList.remove('active');
        }
    });
}

/**
 * Initialize Alunos Modal
 */
function initAlunosModal() {
    const navAlunos = document.getElementById('navAlunos');
    const modalOverlay = document.getElementById('alunosModalOverlay');
    const closeBtn = document.getElementById('closeAlunosModal');
    const modalBody = document.getElementById('alunosModalBody');

    if (!navAlunos || !modalOverlay) return;

    // Open modal on click
    navAlunos.addEventListener('click', async (e) => {
        e.preventDefault();
        modalOverlay.classList.add('active');
        await loadAlunosModal(modalBody);
    });

    // Close modal
    closeBtn?.addEventListener('click', () => {
        modalOverlay.classList.remove('active');
    });

    // Close on overlay click
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) {
            modalOverlay.classList.remove('active');
        }
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
            modalOverlay.classList.remove('active');
        }
    });
}

/**
 * Load Alunos Modal Content
 */
async function loadAlunosModal(container) {
    if (!container) return;

    container.innerHTML = '<div class="loading-spinner">Carregando alunos...</div>';

    try {
        const students = await getStudents();

        if (students.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                        <circle cx="9" cy="7" r="4"/>
                    </svg>
                    <p>Nenhum aluno encontrado</p>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="alunos-grid">
                ${students.map(student => renderAlunoCard(student)).join('')}
            </div>
        `;

    } catch (error) {
        console.error('Erro ao carregar alunos:', error);
        container.innerHTML = '<div class="empty-state"><p>Erro ao carregar alunos</p></div>';
    }
}

/**
 * Render Aluno Card
 */
function renderAlunoCard(student) {
    // Parse resumo if it's a JSON string
    let resumoData = {};
    try {
        if (student.resumo) {
            resumoData = typeof student.resumo === 'string' ? JSON.parse(student.resumo) : student.resumo;
        }
    } catch (e) {
        resumoData = { contexto: student.resumo };
    }

    return `
        <div class="aluno-card">
            <div class="aluno-header">
                <div class="aluno-avatar" style="background-color: ${getAvatarColor(student.status)}">
                    ${getInitials(student.name)}
                </div>
                <div class="aluno-info">
                    <h3>${student.name}</h3>
                    <p><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: middle; margin-right: 4px;"><path d="M15.05 5A5 5 0 0 1 19 8.95M15.05 1A9 9 0 0 1 23 8.94m-1 7.98v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg> ${student.email || 'N/A'}</p>
                </div>
            </div>
            
            <div style="margin-bottom: 12px;">
                <span class="status-badge ${getStatusClass(student.status)}">
                    ${student.status ? student.status.charAt(0).toUpperCase() + student.status.slice(1) : 'N/A'}
                </span>
            </div>
            
            <div class="aluno-stats">
                <div class="stat-item">
                    <div class="stat-value">${student.onboarding_days || 0}</div>
                    <div class="stat-label">Dias</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${student.follow_ups || 0}</div>
                    <div class="stat-label">Follow-ups</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${student.score || 0}</div>
                    <div class="stat-label">Score</div>
                </div>
            </div>
            
            ${resumoData.motivacoes || resumoData.contexto ? `
                <div class="aluno-resumo">
                    ${resumoData.motivacoes ? `<strong>Motivações:</strong> ${resumoData.motivacoes}<br><br>` : ''}
                    ${resumoData.duvidas ? `<strong>Dúvidas:</strong> ${resumoData.duvidas}<br><br>` : ''}
                    ${resumoData.contexto ? `<strong>Contexto:</strong> ${resumoData.contexto}<br><br>` : ''}
                    ${resumoData.sentimento ? `<strong>Sentimento:</strong> ${resumoData.sentimento}` : ''}
                </div>
            ` : ''}
        </div>
    `;
}

/**
 * Initialize Detalhes Aluno Modal
 */
let cachedStudents = [];

function initDetalhesAlunoModal() {
    const modalOverlay = document.getElementById('detalhesAlunoModalOverlay');
    const closeBtn = document.getElementById('closeDetalhesModal');
    const modalBody = document.getElementById('detalhesAlunoBody');

    if (!modalOverlay) return;

    // Event delegation for view details button
    document.addEventListener('click', async (e) => {
        const viewBtn = e.target.closest('.view-details-btn');
        if (viewBtn) {
            const studentId = viewBtn.dataset.studentId;
            modalOverlay.classList.add('active');
            await loadAlunoDetalhes(studentId, modalBody);
        }
    });

    // Close modal
    closeBtn?.addEventListener('click', () => {
        modalOverlay.classList.remove('active');
    });

    // Close on overlay click
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) {
            modalOverlay.classList.remove('active');
        }
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
            modalOverlay.classList.remove('active');
        }
    });
}

/**
 * Load Aluno Detalhes
 */
async function loadAlunoDetalhes(studentId, container) {
    if (!container) return;

    container.innerHTML = '<div class="loading-spinner">Carregando detalhes...</div>';

    try {
        // Get student from cache or fetch
        if (cachedStudents.length === 0) {
            cachedStudents = await getStudents();
        }

        const student = cachedStudents.find(s => s.id === studentId);

        if (!student) {
            container.innerHTML = '<div class="empty-state"><p>Aluno não encontrado</p></div>';
            return;
        }

        // Parse resumo
        let resumoData = {};
        try {
            if (student.resumo) {
                resumoData = typeof student.resumo === 'string' ? JSON.parse(student.resumo) : student.resumo;
            }
        } catch (e) {
            resumoData = { contexto: student.resumo };
        }

        container.innerHTML = `
            <div class="aluno-detalhes-header">
                <div class="aluno-detalhes-avatar" style="background-color: ${getAvatarColor(student.status)}">
                    ${getInitials(student.name)}
                </div>
                <div class="aluno-detalhes-info">
                    <h2>${student.name}</h2>
                    <p><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: middle; margin-right: 4px;"><path d="M15.05 5A5 5 0 0 1 19 8.95M15.05 1A9 9 0 0 1 23 8.94m-1 7.98v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg> ${student.email || 'N/A'}</p>
                    <span class="status-badge ${getStatusClass(student.status)}" style="margin-top: 8px; display: inline-block;">
                        ${student.status ? student.status.charAt(0).toUpperCase() + student.status.slice(1) : 'N/A'}
                    </span>
                </div>
            </div>
            
            <div class="aluno-detalhes-stats">
                <div class="aluno-stat-card">
                    <div class="stat-value">${student.onboarding_days || 0}</div>
                    <div class="stat-label">Dias</div>
                </div>
                <div class="aluno-stat-card">
                    <div class="stat-value">${student.follow_ups || 0}</div>
                    <div class="stat-label">Follow-ups</div>
                </div>
                <div class="aluno-stat-card">
                    <div class="stat-value" style="color: ${getScoreColor(student.score || 0)}">${student.score || 0}</div>
                    <div class="stat-label">Score</div>
                </div>
                <div class="aluno-stat-card">
                    <div class="stat-value">${student.status_acompanhamento || 'N/A'}</div>
                    <div class="stat-label">Status</div>
                </div>
            </div>
            
            ${resumoData.motivacoes ? `
                <div class="aluno-detalhes-section">
                    <h3><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: middle; margin-right: 4px;"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg> Motivações</h3>
                    <p>${resumoData.motivacoes}</p>
                </div>
            ` : ''}
            
            ${resumoData.duvidas ? `
                <div class="aluno-detalhes-section">
                    <h3><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: middle; margin-right: 4px;"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg> Dúvidas</h3>
                    <p>${resumoData.duvidas}</p>
                </div>
            ` : ''}
            
            ${resumoData.contexto ? `
                <div class="aluno-detalhes-section">
                    <h3><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: middle; margin-right: 4px;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg> Contexto</h3>
                    <p>${resumoData.contexto}</p>
                </div>
            ` : ''}
            
            ${resumoData.sentimento ? `
                <div class="aluno-detalhes-section">
                    <h3><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: middle; margin-right: 4px;"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg> Sentimento</h3>
                    <p>${resumoData.sentimento}</p>
                </div>
            ` : ''}
        `;

    } catch (error) {
        console.error('Erro ao carregar detalhes:', error);
        container.innerHTML = '<div class="empty-state"><p>Erro ao carregar detalhes</p></div>';
    }
}

/**
 * Update Metric Cards with real data
 */
function updateMetricCards(students) {
    const totalAlunos = students.length;

    // Count by status
    const engajados = students.filter(s => s.status?.toLowerCase() === 'engajado').length;
    const travados = students.filter(s => s.status?.toLowerCase() === 'travado').length;

    // Taxa de engajamento
    const taxaEngajamento = totalAlunos > 0 ? Math.round((engajados / totalAlunos) * 100) : 0;

    // Média de follow-ups
    const totalFollowUps = students.reduce((sum, s) => sum + (s.follow_ups || 0), 0);
    const mediaFollowUps = totalAlunos > 0 ? (totalFollowUps / totalAlunos).toFixed(1) : 0;

    // Update DOM - KPI Cards
    const metricTotalAlunos = document.getElementById('metricTotalAlunos');
    const metricEngajamento = document.getElementById('metricEngajamento');
    const metricTravados = document.getElementById('metricTravados');
    const metricFollowUps = document.getElementById('metricFollowUps');

    if (metricTotalAlunos) metricTotalAlunos.textContent = totalAlunos;
    if (metricEngajamento) metricEngajamento.textContent = `${taxaEngajamento}%`;
    if (metricTravados) metricTravados.textContent = travados;
    if (metricFollowUps) metricFollowUps.textContent = mediaFollowUps;

    // Update Sidebar Badge - Alunos
    const alunosBadge = document.getElementById('alunosBadge');
    if (alunosBadge) alunosBadge.textContent = totalAlunos;

    console.log('📊 Métricas atualizadas:', { totalAlunos, taxaEngajamento, travados, mediaFollowUps });
}

/**
 * Initialize App
 */
export async function initApp() {
    // Initialize table
    cachedStudents = await getStudents();
    await renderStudentsTable();

    // Update metric cards with real data
    updateMetricCards(cachedStudents);

    // Initialize UI components
    initSidebarToggle();
    initMetricCardEffects();
    initCommandPalette();
    initAlunosModal();
    initDetalhesAlunoModal();
    updateTimestamp();

    // Subscribe to real-time updates
    subscribeToUpdates(async (payload) => {
        console.log('Real-time update received:', payload);
        cachedStudents = await getStudents();
        renderStudentsTable();
        updateMetricCards(cachedStudents);
    });

    console.log('App initialized successfully!');
}

export { renderStudentsTable, updateTimestamp };
