/**
 * Sync Service - Sincronização de Dados
 * Academia Lendária Dashboard
 *
 * Este módulo gerencia a sincronização de dados com fontes externas
 * - Importação de alunos via n8n
 * - Exportação para Google Sheets
 * - API para receber webhooks externos
 */

import { createStudent, updateStudentStatus, getStudents } from './supabase.js';
import { sendToN8n, N8N_EVENTS } from './n8nIntegration.js';

// ============================================
// IMPORTAÇÃO DE DADOS (receber do n8n)
// ============================================

/**
 * Processa dados recebidos de fonte externa (n8n, Hotmart, etc)
 * @param {object} payload - Dados recebidos
 * @returns {object} - Resultado do processamento
 */
export async function processIncomingData(payload) {
    const { action, data, source } = payload;

    console.log(`[Sync] Recebendo dados de: ${source || 'desconhecido'}`);
    console.log(`[Sync] Ação: ${action}`);

    const results = {
        success: [],
        errors: [],
        action: action
    };

    try {
        switch (action) {
            case 'criar_aluno':
            case 'create_student':
                const novoAluno = await createStudent({
                    nome: data.nome || data.name,
                    telefone: data.telefone || data.phone || data.email,
                    status: data.status || 'empenhado',
                    data_compra: data.data_compra || data.purchase_date || new Date().toISOString(),
                    resumo: data.resumo || data.notes || '',
                    origem: source || 'n8n'
                });

                if (novoAluno) {
                    results.success.push({ id: novoAluno.id, nome: novoAluno.nome });
                } else {
                    results.errors.push({ data, error: 'Falha ao criar aluno' });
                }
                break;

            case 'atualizar_status':
            case 'update_status':
                const updated = await updateStudentStatus(
                    data.id || data.student_id,
                    data.status || data.new_status
                );

                if (updated) {
                    results.success.push({ id: updated.id, status: updated.status });
                } else {
                    results.errors.push({ data, error: 'Falha ao atualizar status' });
                }
                break;

            case 'importar_lote':
            case 'bulk_import':
                const alunos = Array.isArray(data) ? data : data.alunos || data.students || [];

                for (const aluno of alunos) {
                    try {
                        const created = await createStudent({
                            nome: aluno.nome || aluno.name,
                            telefone: aluno.telefone || aluno.phone || aluno.email,
                            status: aluno.status || 'empenhado',
                            data_compra: aluno.data_compra || aluno.purchase_date || new Date().toISOString(),
                            resumo: aluno.resumo || aluno.notes || '',
                            origem: source || 'n8n'
                        });

                        if (created) {
                            results.success.push({ id: created.id, nome: created.nome });
                        } else {
                            results.errors.push({ nome: aluno.nome, error: 'Falha ao criar' });
                        }
                    } catch (err) {
                        results.errors.push({ nome: aluno.nome, error: err.message });
                    }
                }
                break;

            case 'sync_hotmart':
            case 'sync_kiwify':
                // Processa webhook de plataforma de pagamento
                const purchaseData = data.purchase || data;
                const buyer = purchaseData.buyer || purchaseData.customer || {};

                const studentFromPurchase = await createStudent({
                    nome: buyer.name || buyer.nome,
                    telefone: buyer.phone || buyer.email || buyer.telefone,
                    status: 'empenhado',
                    data_compra: purchaseData.purchase_date || purchaseData.approved_date || new Date().toISOString(),
                    resumo: `Compra via ${source}: ${purchaseData.product_name || purchaseData.product || 'N/A'}`,
                    origem: source
                });

                if (studentFromPurchase) {
                    results.success.push({
                        id: studentFromPurchase.id,
                        nome: studentFromPurchase.nome,
                        source: source
                    });
                }
                break;

            default:
                results.errors.push({ error: `Ação desconhecida: ${action}` });
        }
    } catch (error) {
        console.error('[Sync] Erro ao processar dados:', error);
        results.errors.push({ error: error.message });
    }

    // Log resultado
    console.log(`[Sync] Resultado: ${results.success.length} sucesso, ${results.errors.length} erros`);

    return results;
}

// ============================================
// EXPORTAÇÃO DE DADOS (enviar para n8n/Sheets)
// ============================================

/**
 * Exporta todos os alunos para o n8n (que pode enviar para Google Sheets)
 * @returns {object} - Resultado da exportação
 */
export async function exportToSheets() {
    const webhookUrl = localStorage.getItem('n8nWebhook');

    if (!webhookUrl) {
        console.warn('[Sync] Webhook n8n não configurado');
        return { success: false, error: 'Webhook não configurado' };
    }

    try {
        const students = await getStudents();

        // Formata dados para planilha
        const sheetsData = students.map(s => ({
            id: s.id,
            nome: s.name,
            contato: s.email,
            status: s.status,
            dias_onboarding: s.onboarding_days,
            follow_ups: s.follow_ups,
            score: s.score,
            data_exportacao: new Date().toISOString()
        }));

        // Envia para n8n que processará e enviará para Google Sheets
        const success = await sendToN8n('export.google_sheets', {
            total_alunos: sheetsData.length,
            alunos: sheetsData,
            sheets_id: localStorage.getItem('sheetsId') || null,
            sheets_tab: localStorage.getItem('sheetsTab') || 'Alunos'
        });

        return {
            success,
            exported: sheetsData.length,
            timestamp: new Date().toISOString()
        };
    } catch (error) {
        console.error('[Sync] Erro ao exportar:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Exporta relatório de métricas para n8n
 * @param {object} metrics - Métricas do dashboard
 */
export async function exportMetrics(metrics) {
    return sendToN8n(N8N_EVENTS.RELATORIO_GERADO, {
        metricas: {
            total_alunos: metrics.total || 0,
            engajados: metrics.engajados || 0,
            travados: metrics.travados || 0,
            em_risco: metrics.risco || 0,
            integrados: metrics.integrados || 0,
            taxa_engajamento: metrics.taxa_engajamento || 0
        },
        periodo: metrics.periodo || 'tempo_real',
        gerado_em: new Date().toISOString()
    });
}

// ============================================
// SINCRONIZAÇÃO BIDIRECIONAL
// ============================================

/**
 * Sincroniza dados com fonte externa
 * @param {string} source - Fonte de dados (n8n, sheets, etc)
 */
export async function syncWithSource(source) {
    console.log(`[Sync] Iniciando sincronização com: ${source}`);

    const result = {
        source,
        timestamp: new Date().toISOString(),
        imported: 0,
        exported: 0,
        errors: []
    };

    try {
        // Exporta dados atuais
        const exportResult = await exportToSheets();
        if (exportResult.success) {
            result.exported = exportResult.exported;
        }

        // Notifica n8n sobre sincronização
        await sendToN8n('sync.completed', {
            source,
            exported: result.exported,
            timestamp: result.timestamp
        });

    } catch (error) {
        result.errors.push(error.message);
    }

    return result;
}

// ============================================
// LISTENER PARA RECEBER DADOS (via postMessage)
// ============================================

/**
 * Configura listener para receber dados de iframe/popup do n8n
 */
export function setupExternalDataListener() {
    window.addEventListener('message', async (event) => {
        // Verifica origem se necessário
        // if (event.origin !== 'https://seu-n8n.com') return;

        const { type, payload } = event.data || {};

        if (type === 'n8n_data' || type === 'external_sync') {
            console.log('[Sync] Dados recebidos via postMessage');
            const result = await processIncomingData(payload);

            // Responde de volta
            if (event.source) {
                event.source.postMessage({
                    type: 'sync_result',
                    result
                }, event.origin);
            }
        }
    });

    console.log('[Sync] Listener de dados externos configurado');
}

// ============================================
// API ENDPOINT SIMULADO (para testes locais)
// ============================================

/**
 * Simula endpoint de API para receber webhooks
 * Em produção, isso seria um endpoint real no backend
 */
export function setupLocalWebhookEndpoint() {
    // Expõe função global para simular recebimento de webhook
    window.receiveWebhook = async function (payload) {
        console.log('[Sync] Webhook recebido (simulado):', payload);
        return await processIncomingData(payload);
    };

    // Expõe função para testar importação
    window.testImport = async function () {
        const testData = {
            action: 'criar_aluno',
            source: 'teste_manual',
            data: {
                nome: 'Aluno Teste ' + Date.now(),
                telefone: '11999999999',
                status: 'empenhado'
            }
        };

        return await processIncomingData(testData);
    };

    // Expõe função para exportar
    window.exportAllToSheets = exportToSheets;

    console.log('[Sync] Endpoint local configurado. Use window.receiveWebhook(payload) para testar');
}

// ============================================
// INICIALIZAÇÃO
// ============================================

export function initSyncService() {
    setupExternalDataListener();
    setupLocalWebhookEndpoint();

    console.log('[Sync] Serviço de sincronização iniciado');
    console.log('[Sync] Funções disponíveis:');
    console.log('  - window.receiveWebhook(payload) - Simula recebimento de webhook');
    console.log('  - window.testImport() - Testa importação de aluno');
    console.log('  - window.exportAllToSheets() - Exporta todos alunos para Sheets via n8n');
}

export default {
    initSyncService,
    processIncomingData,
    exportToSheets,
    exportMetrics,
    syncWithSource
};
