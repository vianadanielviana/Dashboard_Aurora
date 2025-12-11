/**
 * Charts Configuration
 * Academia Lendária Design System (Gold/Dark Mode)
 */

// Design System Colors
const COLORS = {
    primary: '#C9B298',    // Dourado
    success: '#30D158',    // Green
    warning: '#FF9F0A',    // Orange
    danger: '#FF453A',     // Red
    info: '#0A84FF',       // Blue
    purple: '#5E5CE6',     // Indigo
    teal: '#40C8E0',       // Turquesa
    mint: '#63E6E2',       // Menta
    textPrimary: '#FFFFFF',
    textSecondary: '#EBEBF5',
    gridColor: '#38383A'
};

// Chart.js Global Defaults
Chart.defaults.font.family = "'Inter', -apple-system, sans-serif";
Chart.defaults.font.size = 12;
Chart.defaults.color = COLORS.textSecondary;
Chart.defaults.borderColor = COLORS.gridColor;
Chart.defaults.plugins.legend.display = false;

/**
 * Initialize Activity Chart (Bar Chart - Receita Semanal Style)
 */
function initActivityChart() {
    const ctx = document.getElementById('activityChart');
    if (!ctx) return null;

    // Bars matching React reference: primary/20 background with solid gold top border
    const data = {
        labels: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
        datasets: [
            {
                label: 'Atividade',
                data: [45, 70, 30, 85, 50, 95, 60],  // Same values as React reference
                backgroundColor: 'rgba(201, 178, 152, 0.20)',  // primary/20 - gold at 20% opacity
                borderColor: '#C9B298',              // Solid gold top border
                borderWidth: { top: 3, right: 0, bottom: 0, left: 0 },
                borderRadius: { topLeft: 6, topRight: 6, bottomLeft: 0, bottomRight: 0 },
                borderSkipped: false,
                barThickness: 40,
                hoverBackgroundColor: 'rgba(201, 178, 152, 0.40)',  // primary/40 on hover
            }
        ]
    };

    const barChartConfig = {
        type: 'bar',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: '#1C1C1E',
                    titleColor: '#FFFFFF',
                    bodyColor: '#EBEBF5',
                    borderColor: '#38383A',
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 8,
                    titleFont: {
                        family: 'Inter',
                        size: 13,
                        weight: 600
                    },
                    bodyFont: {
                        family: 'Inter',
                        size: 13
                    }
                }
            },
            scales: {
                y: {
                    display: false,
                    beginAtZero: true,
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: '#8E8E93',  // muted-foreground
                        font: {
                            family: 'Inter',
                            size: 10,      // text-[10px]
                            weight: 600    // font-semibold
                        },
                        padding: 8
                    },
                    border: {
                        display: false
                    }
                }
            },
            barPercentage: 0.5,      // Thinner bars
            categoryPercentage: 0.7  // More gap between categories (24px gap)
        }
    };

    const activityChart = new Chart(ctx, barChartConfig);

    // Setup Spotlight Effect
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

    return activityChart;
}

/**
 * Initialize Status Chart (Doughnut Chart - Distribuição de Tráfego Style)
 */
function initStatusChart() {
    const ctx = document.getElementById('statusChart');
    if (!ctx) return null;

    const statusData = [
        { label: 'Empenhado', value: 20, color: '#C9B298' },         // Dourado (outline style)
        { label: 'Engajado', value: 20, color: '#30D158' },          // Verde
        { label: 'Travado', value: 20, color: '#FFD60A' },           // Amarelo/Dourado
        { label: 'Risco', value: 20, color: '#FF453A' },             // Vermelho
        { label: 'Concluído', value: 20, color: '#0A84FF' }          // Azul
    ];

    const data = {
        labels: statusData.map(item => item.label),
        datasets: [{
            data: statusData.map(item => item.value),
            backgroundColor: statusData.map(item => item.color),
            borderColor: '#000000',
            borderWidth: 2,
            hoverOffset: 8
        }]
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',  // Thicker ring like reference
        plugins: {
            tooltip: {
                backgroundColor: '#1C1C1E',
                titleColor: '#FFFFFF',
                bodyColor: '#EBEBF5',
                borderColor: '#38383A',
                borderWidth: 1,
                titleFont: { weight: '600' },
                padding: 12,
                cornerRadius: 8,
                callbacks: {
                    label: function (context) {
                        return `${context.label}: ${context.raw}%`;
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

    // Create custom legend with percentage
    createStatusLegend(statusData);

    return new Chart(ctx, {
        type: 'doughnut',
        data: data,
        options: options
    });
}

/**
 * Create custom legend for status chart (with percentage)
 */
function createStatusLegend(statusData) {
    const legendContainer = document.getElementById('statusLegend');
    if (!legendContainer) return;

    legendContainer.innerHTML = statusData.map(item => `
        <div class="legend-item">
            <div class="legend-label">
                <span class="legend-dot" style="background-color: ${item.color}"></span>
                <span>${item.label}</span>
            </div>
            <span class="legend-value">${item.value}%</span>
        </div>
    `).join('');
}

// Export functions for use in app.js
window.initActivityChart = initActivityChart;
window.initStatusChart = initStatusChart;
