/**
 * Charts Configuration - ES6 Module
 * Academia Lendária Design System (Gold/Dark Mode)
 */

import Chart from 'chart.js/auto';
import { getActivities, getStatusCounts } from './supabase.js';

// Design System Colors v4.1
// Get colors from CSS variables when available
function getCSSVariable(name, fallback) {
    if (typeof getComputedStyle !== 'undefined' && document.documentElement) {
        const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
        return value || fallback;
    }
    return fallback;
}

const COLORS = {
    get primary() { return getCSSVariable('--color-primary', '#C9B298'); },    // Dourado - MAX 8% da interface
    get success() { return getCSSVariable('--color-success', '#34C759'); },    // Green - Engajado/Ativo
    get warning() { return getCSSVariable('--color-warning', '#FF9500'); },    // Orange - Travado/Atenção
    get danger() { return getCSSVariable('--color-danger', '#FF3B30'); },     // Red - Risco/Crítico
    get info() { return getCSSVariable('--color-info', '#007AFF'); },       // Blue - Empenhado/Info
    get textPrimary() { return getCSSVariable('--color-text-primary', '#FFFFFF'); },
    get textSecondary() { return getCSSVariable('--color-text-tertiary', '#888888'); },
    get gridColor() { return getCSSVariable('--color-border', '#242424'); },
    get cardBg() { return getCSSVariable('--color-surface', '#161616'); }
};

// Chart instances
let activityChart = null;
let statusChart = null;

// Set Chart.js global defaults
Chart.defaults.font.family = "'Inter', -apple-system, sans-serif";
Chart.defaults.font.size = 12;
Chart.defaults.color = COLORS.textSecondary;
Chart.defaults.borderColor = COLORS.gridColor;
Chart.defaults.plugins.legend.display = false;

// Helper to get theme-aware colors
function getThemeColors() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    return {
        ticks: isLight ? '#86868B' : '#8E8E93',       // Eixo Y
        labels: isLight ? '#6E6E73' : '#EBEBF5',      // Eixo X
        grid: isLight ? '#E5E5E7' : 'rgba(255, 255, 255, 0.1)',
        centerTextMain: isLight ? '#1D1D1F' : '#FFFFFF',
        centerTextSub: isLight ? '#6E6E73' : '#888888',
        borderColor: isLight ? '#FFFFFF' : '#000000'
    };
}

/**
 * Update all charts when theme changes
 */
export function updateChartsTheme() {
    const colors = getThemeColors();

    // Update global defaults for any new charts
    Chart.defaults.color = colors.ticks;
    Chart.defaults.borderColor = colors.grid;

    if (activityChart) {
        activityChart.options.scales.y.ticks.color = colors.ticks;
        activityChart.options.scales.y.grid.color = colors.grid;
        activityChart.options.scales.x.ticks.color = colors.labels;
        activityChart.update();
    }

    if (statusChart) {
        statusChart.data.datasets[0].borderColor = colors.borderColor;
        statusChart.update(); // Plugin handles text color via getThemeColors
    }
}

/**
 * Initialize Activity Chart (Stacked Bar Chart)
 */
export async function initActivityChart() {
    const ctx = document.getElementById('activityChart');
    if (!ctx) return null;

    // Get real activity data from Supabase (aluno_acompanhamento table)
    const activityData = await getActivities();

    // Labels para faixas de dias de onboarding
    const labels = ['1-7', '8-14', '15-21', '22-28', '29-35', '36-42', '43+'];

    // Use real data from aluno_acompanhamento or fallback to zeros
    const values = Array.isArray(activityData) && activityData.length === 7
        ? activityData
        : [0, 0, 0, 0, 0, 0, 0];

    const themeColors = getThemeColors();

    const data = {
        labels: labels,
        datasets: [
            {
                label: 'Alunos',
                data: values,
                backgroundColor: 'rgba(201, 178, 152, 0.20)',
                borderColor: COLORS.primary,
                borderWidth: { top: 3, right: 0, bottom: 0, left: 0 },
                borderRadius: { topLeft: 6, topRight: 6, bottomLeft: 0, bottomRight: 0 },
                borderSkipped: false,
                barThickness: 40,
                hoverBackgroundColor: 'rgba(201, 178, 152, 0.40)',
            }
        ]
    };

    const config = {
        type: 'bar',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: '#FFFFFF',
                    titleColor: '#000000',
                    bodyColor: '#000000',
                    borderColor: '#242424',
                    borderWidth: 0,
                    padding: 10,
                    cornerRadius: 6,
                    titleFont: { family: 'Inter', size: 12, weight: 700 },
                    bodyFont: { family: 'Inter', size: 12 },
                    displayColors: false,
                    callbacks: {
                        title: (context) => {
                            const dayRanges = ['1-7 dias', '8-14 dias', '15-21 dias', '22-28 dias', '29-35 dias', '36-42 dias', '43+ dias'];
                            return dayRanges[context[0].dataIndex];
                        },
                        label: (context) => `${context.raw} aluno(s)`
                    }
                }
            },
            scales: {
                y: {
                    display: true,
                    beginAtZero: true,
                    grid: {
                        color: themeColors.grid,
                        drawBorder: false
                    },
                    ticks: {
                        color: themeColors.ticks,
                        font: { family: 'Inter', size: 10 },
                        stepSize: 1
                    },
                    border: { display: false }
                },
                x: {
                    grid: { display: false },
                    ticks: {
                        color: themeColors.labels,
                        font: { family: 'Inter', size: 13, weight: 600 },
                        padding: 12
                    },
                    border: { display: false }
                }
            },
            barPercentage: 0.7,
            categoryPercentage: 0.8
        }
    };

    // Destroy existing chart if any
    if (activityChart) activityChart.destroy();

    activityChart = new Chart(ctx, config);
    setupSpotlightEffect();

    return activityChart;
}

/**
 * Initialize Status Chart (Doughnut Chart)
 */
export async function initStatusChart() {
    const ctx = document.getElementById('statusChart');
    if (!ctx) return null;

    // Get real data from Supabase
    const statusCounts = await getStatusCounts();

    // Calculate total
    const total = Object.values(statusCounts).reduce((sum, count) => sum + count, 0);

    // Build status data with percentages (ordem do mais positivo ao mais crítico)
    const statusData = [
        { label: 'Integrado', value: total > 0 ? Math.round((statusCounts.concluido || 0) / total * 100) : 0, count: statusCounts.concluido || 0, color: COLORS.primary },
        { label: 'Engajado', value: total > 0 ? Math.round((statusCounts.engajado || 0) / total * 100) : 0, count: statusCounts.engajado || 0, color: COLORS.success },
        { label: 'Empenhado', value: total > 0 ? Math.round((statusCounts.empenhado || 0) / total * 100) : 0, count: statusCounts.empenhado || 0, color: COLORS.info },
        { label: 'Travado', value: total > 0 ? Math.round((statusCounts.travado || 0) / total * 100) : 0, count: statusCounts.travado || 0, color: COLORS.warning },
        { label: 'Risco', value: total > 0 ? Math.round((statusCounts.risco || 0) / total * 100) : 0, count: statusCounts.risco || 0, color: COLORS.danger }
    ];

    const themeColors = getThemeColors();

    const data = {
        labels: statusData.map(item => item.label),
        datasets: [{
            data: statusData.map(item => item.count),
            backgroundColor: statusData.map(item => item.color),
            borderColor: themeColors.borderColor,
            borderWidth: 2,
            hoverOffset: 4
        }]
    };

    // Plugin para texto no centro do donut
    const centerTextPlugin = {
        id: 'centerText',
        afterDraw: (chart) => {
            const { ctx, chartArea: { width, height } } = chart;
            ctx.save();

            const colors = getThemeColors(); // Get colors dynamically

            // Valor total
            ctx.font = "bold 28px 'Inter', sans-serif";
            ctx.fillStyle = colors.centerTextMain;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(total, width / 2, height / 2 - 8);

            // Label "ALUNOS"
            ctx.font = "600 10px 'Inter', sans-serif";
            ctx.fillStyle = colors.centerTextSub;
            ctx.letterSpacing = '0.1em';
            ctx.fillText('ALUNOS', width / 2, height / 2 + 16);

            ctx.restore();
        }
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
            tooltip: {
                backgroundColor: '#FFFFFF',
                titleColor: '#000000',
                bodyColor: '#000000',
                borderColor: '#242424',
                borderWidth: 0,
                titleFont: { weight: '700', size: 12 },
                bodyFont: { size: 12 },
                padding: 10,
                cornerRadius: 6,
                displayColors: false,
                callbacks: {
                    label: (context) => {
                        const percentage = total > 0 ? Math.round((context.raw / total) * 100) : 0;
                        return `${context.raw} aluno(s) (${percentage}%)`;
                    }
                }
            }
        },
        animation: {
            animateRotate: true,
            animateScale: true,
            duration: 1000,
            easing: 'easeOutQuart'
        }
    };

    // Create legend with counts
    createStatusLegend(statusData, total);

    // Destroy existing chart if any
    if (statusChart) statusChart.destroy();

    statusChart = new Chart(ctx, {
        type: 'doughnut',
        data,
        options,
        plugins: [centerTextPlugin]
    });

    return statusChart;
}

/**
 * Create custom legend for status chart with proportion bars
 */
function createStatusLegend(statusData, total) {
    const legendContainer = document.getElementById('statusLegend');
    if (!legendContainer) return;

    legendContainer.innerHTML = statusData.map(item => `
        <div class="legend-item">
            <span class="legend-dot" style="background-color: ${item.color}"></span>
            <span class="legend-label-text">${item.label}</span>
            <span class="legend-value">${item.value}%</span>
            <div class="legend-bar">
                <div class="legend-bar-fill" style="width: ${item.value}%; background-color: ${item.color}"></div>
            </div>
        </div>
    `).join('');
}

/**
 * Setup spotlight hover effect on cards
 */
function setupSpotlightEffect() {
    document.querySelectorAll('.metric-card, .chart-card').forEach(card => {
        card.classList.add('spotlight-card');
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });
}

// Export for external use
export { COLORS, activityChart, statusChart };
