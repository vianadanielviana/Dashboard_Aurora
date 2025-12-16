/**
 * Dashboard App - ES6 Module
 * Academia Lendária Design System
 */

import { getStudents, subscribeToUpdates } from './supabase.js';
import { updateChartsTheme } from './charts.js';
import { notifyStatusChange, notifyNovoAluno, verificarAlunosTravados } from './n8nIntegration.js';

/**
 * Formata data do próximo follow-up de forma legível
 * @param {string} dateString - Data em formato ISO
 * @returns {string} - Data formatada ou placeholder
 */
function formatFollowUpDate(dateString) {
    if (!dateString) return '<span class="text-muted">-</span>';

    try {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = date - now;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        // Formatar data: 29/12 10:08
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');

        const formattedDate = `${day}/${month} ${hours}:${minutes}`;

        // Adicionar indicador visual baseado na proximidade
        if (diffDays < 0) {
            // Atrasado
            return `<span class="followup-overdue" title="Atrasado">${formattedDate}</span>`;
        } else if (diffDays === 0) {
            // Hoje
            return `<span class="followup-today" title="Hoje">${formattedDate}</span>`;
        } else if (diffDays <= 3) {
            // Próximos 3 dias
            return `<span class="followup-soon" title="Em ${diffDays} dia(s)">${formattedDate}</span>`;
        } else {
            // Futuro
            return `<span class="followup-future">${formattedDate}</span>`;
        }
    } catch (e) {
        console.error('Error formatting follow-up date:', e);
        return '<span class="text-muted">-</span>';
    }
}

/**
 * Render skeleton loading rows for table
 */
function renderTableSkeleton(rows = 5) {
    let html = '';
    for (let i = 0; i < rows; i++) {
        html += `
            <tr class="skeleton-row">
                <td>
                    <div class="student-cell">
                        <div class="skeleton skeleton-avatar"></div>
                        <div style="display: flex; flex-direction: column; gap: 4px;">
                            <div class="skeleton skeleton-text" style="width: 120px;"></div>
                            <div class="skeleton skeleton-text-sm" style="width: 100px;"></div>
                        </div>
                    </div>
                </td>
                <td><div class="skeleton skeleton-badge"></div></td>
                <td><div class="skeleton skeleton-text" style="width: 60px;"></div></td>
                <td><div class="skeleton skeleton-text" style="width: 40px;"></div></td>
                <td><div class="skeleton skeleton-text" style="width: 80px;"></div></td>
                <td>
                    <div class="score-cell">
                        <div class="skeleton skeleton-score-bar"></div>
                        <div class="skeleton skeleton-text" style="width: 28px;"></div>
                    </div>
                </td>
                <td>
                    <div class="action-buttons">
                        <div class="skeleton skeleton-btn"></div>
                    </div>
                </td>
            </tr>
        `;
    }
    return html;
}

/**
 * Render skeleton for bar chart
 */
function renderChartSkeleton() {
    const heights = [60, 80, 45, 90, 70, 55, 75];
    return `
        <div class="chart-skeleton">
            ${heights.map(h => `<div class="skeleton chart-skeleton-bar" style="height: ${h}%;"></div>`).join('')}
        </div>
    `;
}

/**
 * Render skeleton for donut chart
 */
function renderDonutSkeleton() {
    return `
        <div class="donut-skeleton">
            <div class="skeleton donut-skeleton-ring"></div>
            <div class="donut-legend-skeleton">
                <div class="skeleton" style="width: 100%;"></div>
                <div class="skeleton" style="width: 80%;"></div>
                <div class="skeleton" style="width: 90%;"></div>
                <div class="skeleton" style="width: 70%;"></div>
                <div class="skeleton" style="width: 85%;"></div>
            </div>
        </div>
    `;
}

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
 * Render students table with optional filters
 */
async function renderStudentsTable(filters = {}) {
    const tableBody = document.getElementById('studentsTableBody');
    if (!tableBody) return;

    // Show skeleton loading if no cached data
    if (cachedStudents.length === 0) {
        tableBody.innerHTML = renderTableSkeleton(5);
    }

    let students = cachedStudents.length > 0 ? [...cachedStudents] : await getStudents();

    // Apply search filter
    if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        students = students.filter(s =>
            s.name?.toLowerCase().includes(searchLower) ||
            s.email?.toLowerCase().includes(searchLower)
        );
    }

    // Apply status filter
    if (filters.status) {
        students = students.filter(s => s.status?.toLowerCase() === filters.status.toLowerCase());
    }

    // Apply sorting
    if (filters.sort) {
        switch (filters.sort) {
            case 'nome':
                students.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
                break;
            case 'dias':
                students.sort((a, b) => (b.onboarding_days || 0) - (a.onboarding_days || 0));
                break;
            case 'score':
                students.sort((a, b) => (b.score || 0) - (a.score || 0));
                break;
            case 'followups':
                students.sort((a, b) => (b.follow_ups || 0) - (a.follow_ups || 0));
                break;
        }
    }

    // Check for empty state
    if (students.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7">
                    <div class="table-empty-state">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                            <circle cx="9" cy="7" r="4"/>
                            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                        </svg>
                        <h3>Nenhum aluno encontrado</h3>
                        <p>Os alunos aparecerão aqui conforme forem cadastrados ou ajuste os filtros de busca.</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = students.map(student => `
        <tr data-student-id="${student.id}">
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
            <td class="next-followup-cell">${formatFollowUpDate(student.next_follow_up)}</td>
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
                </div>
            </td>
        </tr>
    `).join('');

    // Add animation delay
    const rows = tableBody.querySelectorAll('tr');
    rows.forEach((row, index) => {
        row.style.animationDelay = `${index * 50}ms`;
    });

    // Re-bind event listeners for action buttons
    bindTableActions();
}

/**
 * Initialize table filters
 */
function initTableFilters() {
    const searchInput = document.getElementById('studentSearch');
    const statusFilter = document.getElementById('statusFilter');
    const sortFilter = document.getElementById('sortFilter');

    if (searchInput) {
        searchInput.addEventListener('input', debounce(() => {
            applyTableFilters();
        }, 300));
    }

    if (statusFilter) {
        statusFilter.addEventListener('change', () => applyTableFilters());
    }

    if (sortFilter) {
        sortFilter.addEventListener('change', () => applyTableFilters());
    }
}

/**
 * Apply table filters
 */
function applyTableFilters() {
    const filters = {
        search: document.getElementById('studentSearch')?.value || '',
        status: document.getElementById('statusFilter')?.value || '',
        sort: document.getElementById('sortFilter')?.value || 'nome'
    };
    renderStudentsTable(filters);
}

/**
 * Simple debounce function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Bind table action buttons
 */
function bindTableActions() {
    // View details buttons
    document.querySelectorAll('.view-details-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const studentId = e.currentTarget.getAttribute('data-student-id');
            openStudentDetailsModal(studentId);
        });
    });

    // Quick actions buttons
    document.querySelectorAll('.quick-actions-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const studentId = e.currentTarget.getAttribute('data-student-id');
            openQuickActionsModal(studentId);
        });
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

    if (!modalOverlay) return;

    // Open modal from sidebar nav
    if (navAlunos) {
        navAlunos.addEventListener('click', async (e) => {
            e.preventDefault();
            modalOverlay.classList.add('active');
            await loadAlunosModal(modalBody);
        });
    }

    // Open modal from "Ver todos" link in table
    const tableLinkVerTodos = document.querySelector('.table-link');
    if (tableLinkVerTodos) {
        tableLinkVerTodos.addEventListener('click', async (e) => {
            e.preventDefault();
            modalOverlay.classList.add('active');
            await loadAlunosModal(modalBody);
        });
    }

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
                <div class="aluno-detalhes-info" style="display: flex; flex-direction: column; align-items: flex-start;">
                    <h2 style="margin: 0;">${student.name}</h2>
                    <a href="https://wa.me/${(student.email || '').replace(/\D/g, '')}" target="_blank" class="whatsapp-link" style="display: inline-flex; align-items: center; gap: 6px; color: #25D366; text-decoration: none; font-size: 14px; margin: 8px 0;">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="#25D366">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                        </svg>
                        ${student.email || 'N/A'}
                    </a>
                    <span class="status-badge ${getStatusClass(student.status)}">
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

    // Helper to update KPI with animation
    const updateKPI = (el, value) => {
        if (!el) return;
        el.classList.remove('loading');
        el.classList.add('loaded');
        el.textContent = value;
    };

    updateKPI(metricTotalAlunos, totalAlunos);
    updateKPI(metricEngajamento, `${taxaEngajamento}%`);
    updateKPI(metricTravados, travados);
    updateKPI(metricFollowUps, mediaFollowUps);

    // Update Sidebar Badge - Alunos
    const alunosBadge = document.getElementById('alunosBadge');
    if (alunosBadge) alunosBadge.textContent = totalAlunos;


    console.log('📊 Métricas atualizadas:', { totalAlunos, taxaEngajamento, travados, mediaFollowUps });
}

/**
 * Internationalization (i18n) System
 */
const translations = {
    'pt-BR': {
        // Sidebar
        settings: 'Configurações',
        dashboard: 'Dashboard',
        students: 'Alunos',
        reports: 'Relatórios',
        analysis: 'Análise',
        system: 'Sistema',
        main: 'Principal',

        // Header
        dashboardOnboarding: 'Dashboard Onboarding',
        lastUpdate: 'Última atualização',
        today: 'Hoje',

        // KPI Cards
        totalStudents: 'Total de Alunos',
        engagementRate: 'Taxa de Engajamento',
        blockedStudents: 'Alunos Travados',
        avgFollowUps: 'Média de Follow-ups',
        vsLastMonth: 'vs. mês passado',

        // Charts
        onboardingDays: 'Dias de Onboarding (por aluno)',
        studentInfo: 'Informações dos Alunos',
        connectionMap: 'Mapa de Conexões',

        // Table
        studentDetails: 'Detalhamento de Alunos',
        viewAll: 'Ver Todos',
        student: 'Aluno',
        status: 'Status',
        daysOnboarding: 'Dias Onboarding',
        followUps: 'Follow-ups',
        score: 'Score',
        actions: 'Ações',

        // Status
        engaged: 'Engajado',
        committed: 'Empenhado',
        blocked: 'Travado',
        risk: 'Risco',
        completed: 'Concluído',

        // Modal
        studentList: 'Lista de Alunos',
        studentDetailsTitle: 'Detalhes do Aluno',
        loadingStudents: 'Carregando alunos...',
        noStudentsFound: 'Nenhum aluno encontrado',
        days: 'Dias',
        motivations: 'Motivações',
        doubts: 'Dúvidas',
        context: 'Contexto',
        sentiment: 'Sentimento'
    },
    'en-US': {
        // Sidebar
        settings: 'Settings',
        dashboard: 'Dashboard',
        students: 'Students',
        reports: 'Reports',
        analysis: 'Analysis',
        system: 'System',
        main: 'Main',

        // Header
        dashboardOnboarding: 'Onboarding Dashboard',
        lastUpdate: 'Last update',
        today: 'Today',

        // KPI Cards
        totalStudents: 'Total Students',
        engagementRate: 'Engagement Rate',
        blockedStudents: 'Blocked Students',
        avgFollowUps: 'Avg. Follow-ups',
        vsLastMonth: 'vs. last month',

        // Charts
        onboardingDays: 'Onboarding Days (per student)',
        studentInfo: 'Student Information',
        connectionMap: 'Connection Map',

        // Table
        studentDetails: 'Student Details',
        viewAll: 'View All',
        student: 'Student',
        status: 'Status',
        daysOnboarding: 'Onboarding Days',
        followUps: 'Follow-ups',
        score: 'Score',
        actions: 'Actions',

        // Status
        engaged: 'Engaged',
        committed: 'Committed',
        blocked: 'Blocked',
        risk: 'At Risk',
        completed: 'Completed',

        // Modal
        studentList: 'Student List',
        studentDetailsTitle: 'Student Details',
        loadingStudents: 'Loading students...',
        noStudentsFound: 'No students found',
        days: 'Days',
        motivations: 'Motivations',
        doubts: 'Doubts',
        context: 'Context',
        sentiment: 'Sentiment'
    }
};

let currentLanguage = localStorage.getItem('language') || 'pt-BR';

/**
 * Apply translations to the page
 */
function applyTranslations() {
    const t = translations[currentLanguage];

    // Update all elements with data-i18n attribute
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (t[key]) {
            el.textContent = t[key];
        }
    });

    // Update page title
    document.querySelector('.page-title')?.textContent &&
        (document.querySelector('.page-title').textContent = t.dashboardOnboarding);

    // Update KPI labels
    const metricLabels = document.querySelectorAll('.metric-label');
    if (metricLabels.length >= 4) {
        metricLabels[0].textContent = t.totalStudents;
        metricLabels[1].textContent = t.engagementRate;
        metricLabels[2].textContent = t.blockedStudents;
        metricLabels[3].textContent = t.avgFollowUps;
    }

    // Update chart titles
    const chartTitles = document.querySelectorAll('.chart-title');
    chartTitles.forEach(title => {
        if (title.textContent.includes('Dias') || title.textContent.includes('Days')) {
            title.textContent = t.onboardingDays;
        } else if (title.textContent.includes('Informações') || title.textContent.includes('Information')) {
            title.textContent = t.studentInfo;
        }
    });

    // Update table header
    const tableTitle = document.querySelector('.table-title');
    if (tableTitle) tableTitle.textContent = t.studentDetails;

    const tableLink = document.querySelector('.table-link');
    if (tableLink) tableLink.textContent = t.viewAll;

    // Update table column headers
    const tableHeaders = document.querySelectorAll('.data-table th');
    if (tableHeaders.length >= 6) {
        tableHeaders[0].textContent = t.student;
        tableHeaders[1].textContent = t.status;
        tableHeaders[2].textContent = t.daysOnboarding;
        tableHeaders[3].textContent = t.followUps;
        tableHeaders[4].textContent = t.score;
        tableHeaders[5].textContent = t.actions;
    }

    // Update nav labels
    const navLabels = document.querySelectorAll('.nav-group-label');
    navLabels.forEach(label => {
        if (label.textContent.includes('Principal') || label.textContent.includes('Main')) {
            label.textContent = t.main;
        } else if (label.textContent.includes('Análise') || label.textContent.includes('Analysis')) {
            label.textContent = t.analysis;
        } else if (label.textContent.includes('Sistema') || label.textContent.includes('System')) {
            label.textContent = t.system;
        }
    });

    console.log(`🌍 Language changed to: ${currentLanguage}`);
}



/**
 * Initialize Theme Toggle
 */
function initThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    if (!themeToggle) return;

    // Load saved theme or default to dark
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    // Ensure charts match initial theme
    setTimeout(updateChartsTheme, 100);

    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);

        console.log(`🎨 Theme changed to: ${newTheme}`);

        // Update charts colors
        updateChartsTheme();
    });
}

/**
 * Initialize Language Selector
 */
function initLanguageSelector() {
    const languageSelector = document.getElementById('languageSelector');
    const languageCurrent = document.getElementById('languageCurrent');
    const languageDropdown = document.getElementById('languageDropdown');

    if (!languageSelector || !languageCurrent) return;

    // Set initial state from localStorage
    updateLanguageDisplay();
    applyTranslations();

    // Toggle dropdown
    languageCurrent.addEventListener('click', (e) => {
        e.stopPropagation();
        languageSelector.classList.toggle('open');
    });

    // Handle language selection
    const languageOptions = document.querySelectorAll('.language-option');
    languageOptions.forEach(option => {
        option.addEventListener('click', (e) => {
            e.stopPropagation();
            const newLang = option.getAttribute('data-lang');

            // Update active state
            languageOptions.forEach(opt => opt.classList.remove('active'));
            option.classList.add('active');

            // Update current language
            currentLanguage = newLang;
            localStorage.setItem('language', newLang);

            // Update display and translations
            updateLanguageDisplay();
            applyTranslations();

            // Close dropdown
            languageSelector.classList.remove('open');
        });
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', () => {
        languageSelector.classList.remove('open');
    });
}

/**
 * Update language display in selector
 */
function updateLanguageDisplay() {
    const languageLabel = document.querySelector('.language-label');
    const currentFlag = document.querySelector('.language-current .flag-icon');

    if (currentLanguage === 'en-US') {
        if (languageLabel) languageLabel.textContent = 'EN-US';
        // Swap to US flag
        if (currentFlag) {
            currentFlag.outerHTML = `
                <svg class="flag-icon flag-us" viewBox="0 0 36 24">
                    <rect width="36" height="24" fill="#B22234"/>
                    <rect y="1.85" width="36" height="1.85" fill="#fff"/>
                    <rect y="5.54" width="36" height="1.85" fill="#fff"/>
                    <rect y="9.23" width="36" height="1.85" fill="#fff"/>
                    <rect y="12.92" width="36" height="1.85" fill="#fff"/>
                    <rect y="16.62" width="36" height="1.85" fill="#fff"/>
                    <rect y="20.31" width="36" height="1.85" fill="#fff"/>
                    <rect width="14.4" height="12.92" fill="#3C3B6E"/>
                    <g fill="#fff">
                        <circle cx="2.4" cy="1.5" r="0.6"/>
                        <circle cx="4.8" cy="1.5" r="0.6"/>
                        <circle cx="7.2" cy="1.5" r="0.6"/>
                        <circle cx="9.6" cy="1.5" r="0.6"/>
                        <circle cx="12" cy="1.5" r="0.6"/>
                        <circle cx="1.2" cy="3" r="0.6"/>
                        <circle cx="3.6" cy="3" r="0.6"/>
                        <circle cx="6" cy="3" r="0.6"/>
                        <circle cx="8.4" cy="3" r="0.6"/>
                        <circle cx="10.8" cy="3" r="0.6"/>
                        <circle cx="13.2" cy="3" r="0.6"/>
                    </g>
                </svg>
            `;
        }
    } else {
        if (languageLabel) languageLabel.textContent = 'PT-BR';
        // Swap to BR flag
        if (currentFlag) {
            currentFlag.outerHTML = `
                <svg class="flag-icon flag-br" viewBox="0 0 36 24">
                    <rect width="36" height="24" fill="#009739"/>
                    <polygon points="18,2 34,12 18,22 2,12" fill="#FEDD00"/>
                    <circle cx="18" cy="12" r="6" fill="#002776"/>
                    <path d="M12 11.5 Q18 15, 24 11.5" fill="none" stroke="#fff" stroke-width="1"/>
                </svg>
            `;
        }
    }

    // Update active state in dropdown
    document.querySelectorAll('.language-option').forEach(opt => {
        opt.classList.toggle('active', opt.getAttribute('data-lang') === currentLanguage);
    });
}

/**
 * Open Quick Actions Modal
 */
function openQuickActionsModal(studentId) {
    const modalOverlay = document.getElementById('quickActionsModalOverlay');
    const header = document.getElementById('quickActionsHeader');
    const timeline = document.getElementById('studentTimeline');

    if (!modalOverlay) return;

    // Find student
    const student = cachedStudents.find(s => s.id === studentId);
    if (!student) return;

    // Populate header
    header.innerHTML = `
        <div class="student-modal-avatar" style="background-color: ${getAvatarColor(student.status)}">
            ${getInitials(student.name)}
        </div>
        <div class="student-modal-info">
            <h2>${student.name}</h2>
            <span class="status-badge ${getStatusClass(student.status)}">
                ${student.status ? student.status.charAt(0).toUpperCase() + student.status.slice(1) : 'N/A'}
            </span>
        </div>
    `;

    // Populate timeline
    const activities = [
        { date: 'Há 2 dias', text: 'Último acesso à plataforma' },
        { date: 'Há 3 dias', text: 'Follow-up enviado via WhatsApp' },
        { date: 'Há 5 dias', text: 'Completou módulo de introdução' },
        { date: 'Há 1 semana', text: 'Cadastro realizado' }
    ];

    timeline.innerHTML = activities.map(a => `
        <div class="timeline-item">
            <div class="timeline-dot"></div>
            <div class="timeline-content">
                <span class="timeline-date">${a.date}</span>
                <p>${a.text}</p>
            </div>
        </div>
    `).join('');

    // Show modal
    modalOverlay.classList.add('active');
}

/**
 * Open Student Details Modal
 */
function openStudentDetailsModal(studentId) {
    const modalOverlay = document.getElementById('detalhesAlunoModalOverlay');
    const modalBody = document.getElementById('detalhesAlunoBody');

    if (modalOverlay) {
        modalOverlay.classList.add('active');
        loadAlunoDetalhes(studentId, modalBody);
    }
}

/**
 * Initialize Quick Actions Modal
 */
function initQuickActionsModal() {
    const modalOverlay = document.getElementById('quickActionsModalOverlay');
    const closeBtn = document.getElementById('closeQuickActionsModal');

    if (!modalOverlay) return;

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

    // Quick action buttons
    document.getElementById('actionWhatsApp')?.addEventListener('click', () => {
        alert('Abrindo WhatsApp...');
    });

    document.getElementById('actionPhone')?.addEventListener('click', () => {
        alert('Iniciando ligação...');
    });

    document.getElementById('actionEmail')?.addEventListener('click', () => {
        alert('Abrindo email...');
    });

    document.getElementById('actionSchedule')?.addEventListener('click', () => {
        alert('Abrindo agenda...');
    });
}

/**
 * Initialize App
 */
export async function initApp() {
    // Initialize theme and language first (before content loads)
    initThemeToggle();
    initLanguageSelector();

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
    initQuickActionsModal();
    initTableFilters();
    updateTimestamp();

    // Subscribe to real-time updates
    subscribeToUpdates(async (payload) => {
        console.log('Real-time update received:', payload);

        // Dispara eventos para n8n baseado no tipo de atualização
        if (payload.eventType === 'INSERT') {
            // Novo aluno cadastrado
            await notifyNovoAluno(payload.new);
            console.log('📤 n8n: Notificado sobre novo aluno');
        } else if (payload.eventType === 'UPDATE') {
            // Verifica se o status mudou
            const oldStudent = cachedStudents.find(s => s.id === payload.new.id);
            if (oldStudent && oldStudent.status !== payload.new.status) {
                await notifyStatusChange(payload.new, oldStudent.status, payload.new.status);
                console.log('📤 n8n: Notificado sobre mudança de status');
            }
        }

        cachedStudents = await getStudents();
        renderStudentsTable();
        updateMetricCards(cachedStudents);
    });

    // Verifica alunos travados a cada 30 minutos
    setInterval(async () => {
        if (cachedStudents.length > 0) {
            await verificarAlunosTravados(cachedStudents, 3);
        }
    }, 30 * 60 * 1000); // 30 minutos

    // Verifica alunos travados ao iniciar (após 10 segundos)
    setTimeout(async () => {
        if (cachedStudents.length > 0) {
            await verificarAlunosTravados(cachedStudents, 3);
        }
    }, 10000);

    console.log('App initialized successfully!');
}

export { renderStudentsTable, updateTimestamp };
