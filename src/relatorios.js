/**
 * Relatórios Page Module
 * Academia Lendária Dashboard
 */

import { getStudents, getStatusCounts, getActivities } from './supabase.js';
import Chart from 'chart.js/auto';

let lineChart = null;
let funnelChart = null;

/**
 * Initialize Reports Page
 */
export async function initRelatoriosPage() {
    await loadReportMetrics();
    await initEvolutionChart();
    await initFunnelChart();
    initPeriodFilters();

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
async function initEvolutionChart() {
    const canvas = document.getElementById('evolutionChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    // Sample data for evolution (would come from Supabase in production)
    const data = {
        labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
        datasets: [
            {
                label: 'Integrados',
                data: [2, 4, 6, 8],
                borderColor: '#C9B298',
                backgroundColor: 'rgba(201, 178, 152, 0.1)',
                fill: true,
                tension: 0.4,
                borderWidth: 2,
                pointRadius: 4,
                pointBackgroundColor: '#C9B298'
            },
            {
                label: 'Engajados',
                data: [4, 6, 8, 10],
                borderColor: '#34C759',
                backgroundColor: 'transparent',
                tension: 0.4,
                borderWidth: 2,
                pointRadius: 4,
                pointBackgroundColor: '#34C759'
            },
            {
                label: 'Travados',
                data: [1, 2, 1, 1],
                borderColor: '#FF9500',
                backgroundColor: 'transparent',
                tension: 0.4,
                borderWidth: 2,
                pointRadius: 4,
                pointBackgroundColor: '#FF9500'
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
 * Initialize Funnel Chart
 */
async function initFunnelChart() {
    const students = await getStudents();
    const total = students.length || 1;

    const funnelData = [
        {
            stage: 'Cadastrados',
            value: total,
            percentage: '100%',
            color: '#007AFF'
        },
        {
            stage: 'Empenhados',
            value: students.filter(s => ['empenhado', 'engajado', 'concluido'].includes(s.status?.toLowerCase())).length,
            percentage: '',
            color: '#007AFF'
        },
        {
            stage: 'Engajados',
            value: students.filter(s => ['engajado', 'concluido'].includes(s.status?.toLowerCase())).length,
            percentage: '',
            color: '#34C759'
        },
        {
            stage: 'Integrados',
            value: students.filter(s => s.status?.toLowerCase() === 'concluido').length,
            percentage: '',
            color: '#C9B298'
        }
    ];

    // Calculate percentages
    funnelData.forEach(item => {
        item.percentage = `${Math.round((item.value / total) * 100)}%`;
    });

    // Update funnel visualization
    const funnelContainer = document.getElementById('funnelStages');
    if (!funnelContainer) return;

    funnelContainer.innerHTML = funnelData.map(item => `
        <div class="funnel-stage">
            <div class="funnel-bar" style="width: ${(item.value / total) * 100}%; background-color: ${item.color}"></div>
            <div class="funnel-info">
                <span class="funnel-label">${item.stage}</span>
                <span class="funnel-value">${item.value}</span>
                <span class="funnel-percentage">${item.percentage}</span>
            </div>
        </div>
    `).join('');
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
 * Export table as CSV
 */
export async function exportTableCSV() {
    try {
        const students = await getStudents();

        if (!students || students.length === 0) {
            showToast('Nenhum dado para exportar', 'warning');
            return;
        }

        // CSV header with BOM for Excel compatibility
        const BOM = '\uFEFF';
        const headers = ['Nome', 'Email', 'Status', 'Dias Onboarding', 'Follow-ups', 'Score'];

        // CSV rows
        const rows = students.map(student => [
            (student.name || '').replace(/"/g, '""'),
            (student.email || '').replace(/"/g, '""'),
            (student.status || '').replace(/"/g, '""'),
            student.onboarding_days || 0,
            student.follow_ups || 0,
            student.score || 0
        ]);

        // Combine header and rows - using semicolon for Excel compatibility
        const csvContent = BOM + [
            headers.join(';'),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(';'))
        ].join('\r\n');

        // Create blob
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });

        // Create download link
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        const filename = `relatorio_alunos_${new Date().toISOString().split('T')[0]}.csv`;

        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';

        document.body.appendChild(link);
        link.click();

        // Cleanup
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        showToast('CSV exportado com sucesso!', 'success');

    } catch (error) {
        console.error('Erro ao exportar CSV:', error);
        showToast('Erro ao exportar CSV', 'error');
    }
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

