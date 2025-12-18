/**
 * Export Module - Academia Lendária Dashboard
 * Handles PDF and Excel export functionality
 */

// ====================================
// PDF EXPORT (using browser print)
// ====================================

/**
 * Export dashboard/report to PDF
 * Uses native print dialog with custom print styles
 */
export function exportToPDF(options = {}) {
    const {
        title = 'Academia Lendária - Relatório',
        filename = 'relatorio',
        orientation = 'landscape'
    } = options;

    // Create print-specific styles
    const printStyles = document.createElement('style');
    printStyles.id = 'print-styles';
    printStyles.innerHTML = `
        @media print {
            @page {
                size: ${orientation === 'landscape' ? 'A4 landscape' : 'A4 portrait'};
                margin: 15mm;
            }

            body {
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
            }

            .sidebar, .page-header, .header-actions, .btn, .theme-toggle,
            .language-selector, .mobile-menu-btn, .toast-container {
                display: none !important;
            }

            .main-content {
                margin: 0 !important;
                padding: 0 !important;
                width: 100% !important;
            }

            .print-header {
                display: block !important;
                text-align: center;
                margin-bottom: 20px;
                padding-bottom: 15px;
                border-bottom: 2px solid #C9B298;
            }

            .print-header h1 {
                font-size: 24px;
                color: #1D1D1F;
                margin-bottom: 5px;
            }

            .print-header .print-date {
                font-size: 12px;
                color: #666;
            }

            .metric-card, .chart-card, .card {
                break-inside: avoid;
                page-break-inside: avoid;
                box-shadow: none !important;
                border: 1px solid #ddd !important;
                background: white !important;
            }

            .metrics-grid {
                display: grid !important;
                grid-template-columns: repeat(4, 1fr) !important;
                gap: 15px !important;
            }

            .charts-row {
                display: grid !important;
                grid-template-columns: repeat(2, 1fr) !important;
                gap: 15px !important;
                margin-top: 20px !important;
            }

            table {
                width: 100% !important;
                border-collapse: collapse !important;
            }

            th, td {
                border: 1px solid #ddd !important;
                padding: 8px !important;
                text-align: left !important;
                font-size: 11px !important;
            }

            th {
                background: #f5f5f5 !important;
                font-weight: 600 !important;
            }

            .status-badge {
                padding: 2px 8px !important;
                border-radius: 10px !important;
                font-size: 10px !important;
            }

            .print-footer {
                display: block !important;
                position: fixed;
                bottom: 0;
                left: 0;
                right: 0;
                text-align: center;
                font-size: 10px;
                color: #888;
                padding: 10px 0;
                border-top: 1px solid #ddd;
            }
        }
    `;

    // Create print header
    const printHeader = document.createElement('div');
    printHeader.className = 'print-header';
    printHeader.style.display = 'none';
    printHeader.innerHTML = `
        <h1>${title}</h1>
        <p class="print-date">Gerado em: ${new Date().toLocaleString('pt-BR')}</p>
    `;

    // Create print footer
    const printFooter = document.createElement('div');
    printFooter.className = 'print-footer';
    printFooter.style.display = 'none';
    printFooter.innerHTML = `
        Academia Lendária - ${title} - Página <span class="pageNumber"></span>
    `;

    // Add elements to document
    document.head.appendChild(printStyles);
    document.body.prepend(printHeader);
    document.body.appendChild(printFooter);

    // Set document title for PDF filename
    const originalTitle = document.title;
    document.title = filename;

    // Print
    window.print();

    // Cleanup after print
    setTimeout(() => {
        printStyles.remove();
        printHeader.remove();
        printFooter.remove();
        document.title = originalTitle;
    }, 1000);
}

// ====================================
// EXCEL EXPORT (CSV with UTF-8 BOM)
// ====================================

/**
 * Export data to Excel-compatible CSV
 * @param {Array} data - Array of objects to export
 * @param {Object} options - Export options
 */
export function exportToExcel(data, options = {}) {
    const {
        filename = 'dados',
        columns = null, // If null, uses all keys from first object
        headers = null, // Custom headers mapping
        dateFormat = 'DD/MM/YYYY HH:mm'
    } = options;

    if (!data || data.length === 0) {
        console.warn('No data to export');
        return;
    }

    // Determine columns
    const cols = columns || Object.keys(data[0]);

    // Create header row
    const headerRow = cols.map(col => {
        if (headers && headers[col]) {
            return headers[col];
        }
        // Convert camelCase to Title Case
        return col.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
    });

    // Create data rows
    const rows = data.map(item => {
        return cols.map(col => {
            let value = item[col];

            // Handle null/undefined
            if (value === null || value === undefined) {
                return '';
            }

            // Handle dates
            if (value instanceof Date) {
                return formatDate(value, dateFormat);
            }

            // Handle objects
            if (typeof value === 'object') {
                return JSON.stringify(value);
            }

            // Handle strings with special characters
            if (typeof value === 'string') {
                // Escape quotes
                value = value.replace(/"/g, '""');
                // Wrap in quotes if contains comma, newline, or quotes
                if (value.includes(',') || value.includes('\n') || value.includes('"')) {
                    value = `"${value}"`;
                }
            }

            return value;
        });
    });

    // Combine header and data
    const csvContent = [headerRow, ...rows]
        .map(row => row.join(','))
        .join('\n');

    // Add UTF-8 BOM for Excel compatibility
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });

    // Create download link
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}_${formatDate(new Date(), 'YYYY-MM-DD')}.csv`);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
}

// ====================================
// JSON EXPORT
// ====================================

/**
 * Export data to JSON file
 * @param {any} data - Data to export
 * @param {string} filename - Filename without extension
 */
export function exportToJSON(data, filename = 'dados') {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });

    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}_${formatDate(new Date(), 'YYYY-MM-DD')}.json`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(link.href);
}

// ====================================
// TABLE TO CSV
// ====================================

/**
 * Export HTML table to CSV
 * @param {HTMLTableElement|string} table - Table element or selector
 * @param {string} filename - Filename without extension
 */
export function exportTableToCSV(table, filename = 'tabela') {
    const tableElement = typeof table === 'string'
        ? document.querySelector(table)
        : table;

    if (!tableElement) {
        console.warn('Table not found');
        return;
    }

    const rows = [];

    // Get headers
    const headerCells = tableElement.querySelectorAll('thead th');
    const headers = Array.from(headerCells).map(th => {
        let text = th.textContent.trim();
        // Escape quotes
        text = text.replace(/"/g, '""');
        return `"${text}"`;
    });
    rows.push(headers.join(','));

    // Get data rows
    const dataRows = tableElement.querySelectorAll('tbody tr');
    dataRows.forEach(row => {
        const cells = row.querySelectorAll('td');
        const rowData = Array.from(cells).map(td => {
            let text = td.textContent.trim();
            text = text.replace(/"/g, '""');
            return `"${text}"`;
        });
        rows.push(rowData.join(','));
    });

    const csvContent = rows.join('\n');
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });

    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}_${formatDate(new Date(), 'YYYY-MM-DD')}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(link.href);
}

// ====================================
// CHART TO IMAGE
// ====================================

/**
 * Export Chart.js chart to PNG
 * @param {Chart} chart - Chart.js instance
 * @param {string} filename - Filename without extension
 */
export function exportChartToImage(chart, filename = 'grafico') {
    if (!chart || !chart.canvas) {
        console.warn('Invalid chart instance');
        return;
    }

    const link = document.createElement('a');
    link.href = chart.toBase64Image('image/png', 1);
    link.download = `${filename}_${formatDate(new Date(), 'YYYY-MM-DD')}.png`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// ====================================
// HELPER FUNCTIONS
// ====================================

/**
 * Format date with pattern
 * @param {Date} date - Date object
 * @param {string} pattern - Format pattern (DD/MM/YYYY, etc.)
 */
function formatDate(date, pattern = 'DD/MM/YYYY') {
    const pad = (n) => String(n).padStart(2, '0');

    const day = pad(date.getDate());
    const month = pad(date.getMonth() + 1);
    const year = date.getFullYear();
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());
    const seconds = pad(date.getSeconds());

    return pattern
        .replace('DD', day)
        .replace('MM', month)
        .replace('YYYY', year)
        .replace('HH', hours)
        .replace('mm', minutes)
        .replace('ss', seconds);
}

// ====================================
// EXPORT REPORT WITH FULL DATA
// ====================================

/**
 * Export complete report with students data
 * @param {Array} students - Students data array
 */
export function exportStudentsReport(students) {
    const headers = {
        nome: 'Nome do Aluno',
        email: 'E-mail',
        status: 'Status',
        dia_onboarding: 'Dia do Onboarding',
        modulo_atual: 'Módulo Atual',
        proximo_follow_up: 'Próximo Follow-up',
        data_inicio: 'Data de Início',
        ultima_atividade: 'Última Atividade',
        notas: 'Observações'
    };

    exportToExcel(students, {
        filename: 'alunos_academia_lendaria',
        headers,
        columns: Object.keys(headers)
    });
}

/**
 * Export weekly performance report
 * @param {Array} weeklyData - Weekly performance data
 */
export function exportWeeklyReport(weeklyData) {
    const headers = {
        semana: 'Semana',
        novos_alunos: 'Novos Alunos',
        concluidos: 'Concluídos',
        taxa_engajamento: 'Taxa de Engajamento (%)',
        alunos_risco: 'Alunos em Risco',
        media_dias: 'Média de Dias no Onboarding'
    };

    exportToExcel(weeklyData, {
        filename: 'relatorio_semanal',
        headers
    });
}
