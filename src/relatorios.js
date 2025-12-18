/**
 * Relatórios Page Module
 * Academia Lendária Dashboard
 */

import { getStudents, getStatusCounts, getActivities } from './supabase.js';
import { translations } from './i18n.js';
import Chart from 'chart.js/auto';

let lineChart = null;
let funnelChart = null;

/**
 * Get current language translations for reports
 */
function getTranslations() {
    const lang = localStorage.getItem('appLang') || 'pt-BR';
    return translations[lang]?.relatorios?.charts || translations['pt-BR'].relatorios.charts;
}

/**
 * Initialize Reports Page
 */
export async function initRelatoriosPage() {
    await loadReportMetrics();
    await initEvolutionChart();
    await initFunnelChart();
    initPeriodFilters();

    // Listen for language changes to refresh charts with new translations
    window.addEventListener('languageChanged', async () => {
        await initEvolutionChart();
        await initFunnelChart();
    });

    console.log('📊 Relatórios page initialized');
}

/**
 * Load Report Metrics
 */
async function loadReportMetrics() {
    const students = await getStudents();

    // Calculate metrics
    const total = students.length;
    const avgDays = students.length > 0
        ? (students.reduce((sum, s) => sum + (s.onboarding_days || 0), 0) / students.length).toFixed(1)
        : 0;

    const integrados = students.filter(s => s.status?.toLowerCase() === 'concluido').length;
    const taxaConclusao = total > 0 ? Math.round((integrados / total) * 100) : 0;
    const emRisco = students.filter(s => s.status?.toLowerCase() === 'risco').length;

    // Update DOM
    const metricTotal = document.getElementById('reportMetricTotal');
    const metricDays = document.getElementById('reportMetricDays');
    const metricRate = document.getElementById('reportMetricRate');
    const metricRisk = document.getElementById('reportMetricRisk');

    if (metricTotal) metricTotal.textContent = total;
    if (metricDays) metricDays.textContent = avgDays;
    if (metricRate) metricRate.textContent = `${taxaConclusao}%`;
    if (metricRisk) metricRisk.textContent = emRisco;
}

/**
 * Initialize Evolution Line Chart
 */
/**
 * Initialize Evolution Line Chart with Real Data
 */
async function initEvolutionChart() {
    const canvas = document.getElementById('evolutionChart');
    if (!canvas) return;

    const students = await getStudents();
    const weeklyData = processWeeklyData(students);

    // Update Table with same data
    renderPerformanceTable(weeklyData);

    const ctx = canvas.getContext('2d');

    // Get translations for current language
    const t = getTranslations();

    // Extract data for chart (reverse chronological for chart left-to-right)
    const chartLabels = weeklyData.map(w => w.label).reverse();
    const integradosData = weeklyData.map(w => w.integrados).reverse();
    const engajadosData = weeklyData.map(w => w.engajados).reverse();
    const travadosData = weeklyData.map(w => w.travados).reverse();
    const riscoData = weeklyData.map(w => w.risco).reverse();

    const data = {
        labels: chartLabels,
        datasets: [
            {
                label: t.integrados || 'Integrados',
                data: integradosData,
                borderColor: '#C9B298',
                backgroundColor: 'rgba(201, 178, 152, 0.1)',
                fill: true,
                tension: 0.4,
                borderWidth: 2,
                pointRadius: 4,
                pointBackgroundColor: '#C9B298'
            },
            {
                label: t.engajados || 'Engajados',
                data: engajadosData,
                borderColor: '#34C759',
                backgroundColor: 'transparent',
                tension: 0.4,
                borderWidth: 2,
                pointRadius: 4,
                pointBackgroundColor: '#34C759'
            },
            {
                label: t.travados || 'Travados',
                data: travadosData,
                borderColor: '#FF9500',
                backgroundColor: 'transparent',
                tension: 0.4,
                borderWidth: 2,
                pointRadius: 4,
                pointBackgroundColor: '#FF9500'
            },
            {
                label: t.em_risco || 'Em Risco',
                data: riscoData,
                borderColor: '#FF3B30',
                backgroundColor: 'transparent',
                tension: 0.4,
                borderWidth: 2,
                pointRadius: 4,
                pointBackgroundColor: '#FF3B30'
            }
        ]
    };

    if (lineChart) {
        lineChart.destroy();
    }

    lineChart = new Chart(ctx, {
        type: 'line',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: '#161616',
                    titleColor: '#FFFFFF',
                    bodyColor: '#888888',
                    borderColor: '#242424',
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 8
                }
            },
            scales: {
                x: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)'
                    },
                    ticks: {
                        color: '#888888',
                        font: {
                            family: 'Inter',
                            size: 12
                        }
                    }
                },
                y: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#888888', font: { family: 'Inter', size: 12 } },
                    beginAtZero: true
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            }
        }
    });
}

/**
 * Process students data into weekly buckets
 */
function processWeeklyData(students) {
    const weeks = [];
    const now = new Date();

    // Create last 4 weeks buckets
    for (let i = 0; i < 4; i++) {
        const end = new Date(now);
        end.setDate(now.getDate() - (i * 7));
        const start = new Date(end);
        start.setDate(end.getDate() - 6);

        weeks.push({
            start,
            end,
            label: `${formatDate(start)} - ${formatDate(end)}`,
            students: [],
            integrados: 0,
            engajados: 0,
            travados: 0,
            risco: 0,
            novos: 0,
            tempoMedio: 0
        });
    }

    // Distribute students
    students.forEach(student => {
        const studentDate = student.created_at ? new Date(student.created_at) : new Date(); // Fallback to now if no date

        // Find matching week
        const week = weeks.find(w => studentDate >= w.start && studentDate <= new Date(w.end.getTime() + 86400000));

        if (week) {
            week.students.push(student);
            week.novos++;

            // Count status
            const status = (student.status || '').toLowerCase();
            if (status === 'concluido') week.integrados++;
            if (['engajado', 'empenhado'].includes(status)) week.engajados++;
            if (status === 'travado') week.travados++;
            if (status === 'risco') week.risco++;

            // Accumulate days for average
            week.tempoMedio += (student.onboarding_days || 0);
        }
    });

    // Calculate averages and finalize
    weeks.forEach(week => {
        if (week.novos > 0) {
            week.tempoMedio = (week.tempoMedio / week.students.length).toFixed(1);
            week.conversao = Math.round((week.integrados / week.novos) * 100);
        } else {
            week.tempoMedio = 0;
            week.conversao = 0;
        }
    });

    return weeks; // Recent first
}

/**
 * Helper to format date DD/MM
 */
function formatDate(date) {
    return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}`;
}

/**
 * Render Performance Table
 */
function renderPerformanceTable(weeklyData) {
    const tbody = document.getElementById('performanceTableBody');
    if (!tbody) return;

    tbody.innerHTML = weeklyData.map((week, index) => {
        // Calculate trend (compare with next week in array which is actually previous week chronologically)
        const previousWeek = weeklyData[index + 1];
        let trendIcon = '';

        if (previousWeek) {
            if (week.integrados > previousWeek.integrados) {
                trendIcon = `<svg class="trend-icon positive" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#30D158" stroke-width="2"><polyline points="23,6 13.5,15.5 8.5,10.5 1,18" /><polyline points="17 6 23 6 23 12" /></svg>`;
            } else if (week.integrados < previousWeek.integrados) {
                trendIcon = `<svg class="trend-icon negative" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FF453A" stroke-width="2"><polyline points="23,18 13.5,8.5 8.5,13.5 1,6" /><polyline points="17 18 23 18 23 12" /></svg>`;
            } else {
                trendIcon = `<svg class="trend-icon neutral" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FF9500" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>`;
            }
        } else {
            trendIcon = `<svg class="trend-icon neutral" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8E8E93" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12" /></svg>`;
        }

        // Determine badge color
        let badgeClass = 'neutral';
        if (week.conversao >= 50) badgeClass = 'success';
        else if (week.conversao <= 30) badgeClass = 'warning';

        return `
            <tr>
                <td>${week.label}</td>
                <td>${week.novos}</td>
                <td>${week.integrados}</td>
                <td><span class="badge ${badgeClass}">${week.conversao}%</span></td>
                <td>${week.tempoMedio || '-'} dias</td>
                <td>${trendIcon}</td>
            </tr>
        `;
    }).join('');
}

/**
 * Initialize Funnel Chart
 */
/**
 * Initialize Funnel Chart
 */
async function initFunnelChart() {
    try {
        const students = await getStudents();
        const total = students.length; // Use raw length, handle 0 in calc

        if (!students) {
            console.error('No students data for funnel');
            return;
        }

        // Helper for safe percentage
        const calcPercent = (val) => total > 0 ? Math.round((val / total) * 100) : 0;

        // Get translations for current language
        const t = getTranslations();

        // Calculate stages
        const cadastrados = total;
        const empenhados = students.filter(s => (s.status || '').toLowerCase() === 'empenhado').length;
        const engajados = students.filter(s => (s.status || '').toLowerCase() === 'engajado').length;
        const travados = students.filter(s => (s.status || '').toLowerCase() === 'travado').length;
        const risco = students.filter(s => (s.status || '').toLowerCase() === 'risco').length;
        const integrados = students.filter(s => (s.status || '').toLowerCase() === 'concluido').length;

        const funnelData = [
            {
                stage: t.cadastrados || 'Cadastrados',
                value: cadastrados,
                percentage: '100%',
                width: '100%',
                color: '#8E8E93' // Gray - Total cadastrados
            },
            {
                stage: t.empenhados || 'Empenhados',
                value: empenhados,
                percentage: `${calcPercent(empenhados)}%`,
                width: `${Math.max(calcPercent(empenhados), 10)}%`,
                color: '#007AFF' // Blue - Empenhado (igual ao Status Chart)
            },
            {
                stage: t.engajados || 'Engajados',
                value: engajados,
                percentage: `${calcPercent(engajados)}%`,
                width: `${Math.max(calcPercent(engajados), 10)}%`,
                color: '#34C759' // Green - Engajado (igual ao Status Chart)
            },
            {
                stage: t.travados || 'Travados',
                value: travados,
                percentage: `${calcPercent(travados)}%`,
                width: `${Math.max(calcPercent(travados), 10)}%`,
                color: '#FF9500' // Orange - Travado (igual ao Status Chart)
            },
            {
                stage: t.em_risco || 'Em Risco',
                value: risco,
                percentage: `${calcPercent(risco)}%`,
                width: `${Math.max(calcPercent(risco), 10)}%`,
                color: '#FF3B30' // Red - Risco (igual ao Status Chart)
            },
            {
                stage: t.integrados || 'Integrados',
                value: integrados,
                percentage: `${calcPercent(integrados)}%`,
                width: `${Math.max(calcPercent(integrados), 10)}%`,
                color: '#C9B298' // Gold - Integrado/Concluído (igual ao Status Chart)
            }
        ];

        // Update funnel visualization
        const funnelContainer = document.getElementById('funnelStages');
        if (!funnelContainer) return;

        funnelContainer.innerHTML = funnelData.map(item => `
            <div class="funnel-stage">
                <div class="funnel-bar" style="width: ${item.width}; background-color: ${item.color}"></div>
                <div class="funnel-info">
                    <span class="funnel-label">${item.stage}</span>
                    <span class="funnel-value">${item.value}</span>
                    <span class="funnel-percentage">${item.percentage}</span>
                </div>
            </div>
        `).join('');

        console.log('📊 Funnel updated:', funnelData);

    } catch (error) {
        console.error('Error updating funnel:', error);
    }
}

/**
 * Initialize Period Filters
 */
function initPeriodFilters() {
    const filterChips = document.querySelectorAll('.filter-chip');

    filterChips.forEach(chip => {
        chip.addEventListener('click', () => {
            // Remove active from all
            filterChips.forEach(c => c.classList.remove('active'));
            // Add active to clicked
            chip.classList.add('active');

            // Reload data based on period (would filter by date in production)
            loadReportMetrics();

            console.log(`📅 Period filter: ${chip.textContent}`);
        });
    });
}

/**
 * Export report as PDF
 */
export async function exportReportPDF() {
    // Create a printable version
    const relatoriosPage = document.getElementById('relatoriosPage');
    if (!relatoriosPage) {
        showToast('Erro ao gerar PDF', 'error');
        return;
    }

    // Add print class for styling
    document.body.classList.add('printing');

    // Use browser print functionality
    window.print();

    // Remove print class
    setTimeout(() => {
        document.body.classList.remove('printing');
    }, 100);

    showToast('PDF exportado com sucesso!', 'success');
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
        <div class="toast-content">${message}</div>
        <button class="toast-close" onclick="this.parentElement.remove()">×</button>
    `;
    container.appendChild(toast);

    setTimeout(() => toast.remove(), 5000);
}

