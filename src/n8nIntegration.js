/**
 * n8n Integration Service
 * Academia Lendária Dashboard
 *
 * Este módulo gerencia todas as integrações com n8n via webhooks
 */

// Configuração do n8n
const N8N_CONFIG = {
    getWebhookUrl: () => localStorage.getItem('n8nWebhook') || '',
    getApiKey: () => localStorage.getItem('n8nApiKey') || '',
    isConfigured: () => !!localStorage.getItem('n8nWebhook')
};

// Tipos de eventos que disparam webhooks
export const N8N_EVENTS = {
    // Eventos de Aluno
    ALUNO_CRIADO: 'aluno.criado',
    ALUNO_STATUS_CHANGED: 'aluno.status_changed',
    ALUNO_TRAVADO: 'aluno.travado',
    ALUNO_EM_RISCO: 'aluno.em_risco',
    ALUNO_INTEGRADO: 'aluno.integrado',
    ALUNO_INATIVO: 'aluno.inativo',

    // Eventos de Onboarding
    ONBOARDING_COMPLETO: 'onboarding.completo',
    ONBOARDING_PROGRESSO: 'onboarding.progresso',

    // Eventos de Sistema
    RELATORIO_GERADO: 'sistema.relatorio_gerado',
    ALERTA_METRICAS: 'sistema.alerta_metricas'
};

/**
 * Envia dados para o webhook do n8n
 * @param {string} eventType - Tipo do evento
 * @param {object} payload - Dados a serem enviados
 * @returns {Promise<boolean>} - Sucesso ou falha
 */
export async function sendToN8n(eventType, payload) {
    const webhookUrl = N8N_CONFIG.getWebhookUrl();

    if (!webhookUrl) {
        console.warn('[n8n] Webhook não configurado. Configure em Configurações > Integrações');
        return false;
    }

    const data = {
        event: eventType,
        timestamp: new Date().toISOString(),
        source: 'academia-lendaria-dashboard',
        payload: payload
    };

    try {
        console.log(`[n8n] Enviando evento: ${eventType}`, data);

        // Converte dados para query string para GET request
        const params = new URLSearchParams({
            event: eventType,
            timestamp: data.timestamp,
            source: data.source,
            data: JSON.stringify(payload)
        });

        const urlWithParams = `${webhookUrl}?${params.toString()}`;

        const response = await fetch(urlWithParams, {
            method: 'GET',
            headers: {
                ...(N8N_CONFIG.getApiKey() && { 'X-API-Key': N8N_CONFIG.getApiKey() })
            }
        });

        if (response.ok) {
            console.log(`[n8n] Evento ${eventType} enviado com sucesso`);
            logWebhookHistory(eventType, 'success', data);
            return true;
        } else {
            console.error(`[n8n] Erro ao enviar evento: ${response.status}`);
            logWebhookHistory(eventType, 'error', data, response.status);
            return false;
        }
    } catch (error) {
        console.error('[n8n] Erro de conexão:', error.message);
        logWebhookHistory(eventType, 'error', data, error.message);
        return false;
    }
}

/**
 * Registra histórico de webhooks enviados
 */
function logWebhookHistory(event, status, data, error = null) {
    const history = JSON.parse(localStorage.getItem('n8nWebhookHistory') || '[]');
    history.unshift({
        event,
        status,
        timestamp: new Date().toISOString(),
        error
    });
    // Mantém apenas os últimos 50 registros
    localStorage.setItem('n8nWebhookHistory', JSON.stringify(history.slice(0, 50)));
}

/**
 * Obtém histórico de webhooks
 */
export function getWebhookHistory() {
    return JSON.parse(localStorage.getItem('n8nWebhookHistory') || '[]');
}

// ============================================
// PARTE 1: AUTOMAÇÃO DE NOTIFICAÇÕES
// ============================================

/**
 * Notifica quando um aluno fica travado por X dias
 * @param {object} aluno - Dados do aluno
 * @param {number} diasTravado - Quantos dias está travado
 */
export async function notifyAlunoTravado(aluno, diasTravado) {
    return sendToN8n(N8N_EVENTS.ALUNO_TRAVADO, {
        aluno: {
            id: aluno.id,
            nome: aluno.nome,
            email: aluno.email,
            telefone: aluno.telefone || null
        },
        diasTravado: diasTravado,
        ultimaAtividade: aluno.ultimaAtividade || null,
        etapaAtual: aluno.etapa || null,
        acao_sugerida: diasTravado > 7 ? 'contato_urgente' : 'lembrete_gentil'
    });
}

/**
 * Notifica quando um aluno completa o onboarding
 * @param {object} aluno - Dados do aluno
 */
export async function notifyOnboardingCompleto(aluno) {
    return sendToN8n(N8N_EVENTS.ONBOARDING_COMPLETO, {
        aluno: {
            id: aluno.id,
            nome: aluno.nome,
            email: aluno.email,
            telefone: aluno.telefone || null
        },
        dataInicio: aluno.dataInicio,
        dataConclusao: new Date().toISOString(),
        tempoOnboarding: calcularTempoOnboarding(aluno.dataInicio),
        mensagem_sugerida: `Parabéns ${aluno.nome.split(' ')[0]}! Você completou o onboarding com sucesso!`
    });
}

/**
 * Alerta a equipe sobre alunos em risco
 * @param {object} aluno - Dados do aluno
 * @param {string} motivoRisco - Motivo do aluno estar em risco
 */
export async function alertAlunoEmRisco(aluno, motivoRisco) {
    return sendToN8n(N8N_EVENTS.ALUNO_EM_RISCO, {
        aluno: {
            id: aluno.id,
            nome: aluno.nome,
            email: aluno.email,
            telefone: aluno.telefone || null,
            status: aluno.status
        },
        motivoRisco: motivoRisco,
        prioridade: 'alta',
        acoes_recomendadas: [
            'Entrar em contato via WhatsApp',
            'Agendar call de suporte',
            'Enviar material de ajuda'
        ]
    });
}

/**
 * Notifica mudança de status de um aluno
 * @param {object} aluno - Dados do aluno
 * @param {string} statusAnterior - Status anterior
 * @param {string} statusNovo - Novo status
 */
export async function notifyStatusChange(aluno, statusAnterior, statusNovo) {
    // Dispara evento específico baseado no novo status
    if (statusNovo === 'integrado') {
        await notifyOnboardingCompleto(aluno);
    } else if (statusNovo === 'travado') {
        await notifyAlunoTravado(aluno, 1);
    } else if (statusNovo === 'risco') {
        await alertAlunoEmRisco(aluno, 'Status alterado para risco');
    }

    // Sempre envia o evento genérico de mudança de status
    return sendToN8n(N8N_EVENTS.ALUNO_STATUS_CHANGED, {
        aluno: {
            id: aluno.id,
            nome: aluno.nome,
            email: aluno.email
        },
        statusAnterior,
        statusNovo,
        dataAlteracao: new Date().toISOString()
    });
}

/**
 * Notifica quando um novo aluno é cadastrado
 * @param {object} aluno - Dados do aluno
 */
export async function notifyNovoAluno(aluno) {
    return sendToN8n(N8N_EVENTS.ALUNO_CRIADO, {
        aluno: {
            id: aluno.id,
            nome: aluno.nome,
            email: aluno.email,
            telefone: aluno.telefone || null
        },
        dataCadastro: new Date().toISOString(),
        origem: aluno.origem || 'manual',
        workflow_sugerido: 'sequencia_boas_vindas'
    });
}

// ============================================
// FUNÇÕES AUXILIARES
// ============================================

function calcularTempoOnboarding(dataInicio) {
    if (!dataInicio) return null;
    const inicio = new Date(dataInicio);
    const fim = new Date();
    const diffTime = Math.abs(fim - inicio);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return `${diffDays} dias`;
}

// ============================================
// VERIFICAÇÃO AUTOMÁTICA DE ALUNOS TRAVADOS
// ============================================

/**
 * Verifica alunos travados e dispara notificações
 * @param {array} alunos - Lista de alunos
 * @param {number} diasLimite - Dias sem atividade para considerar travado
 */
export async function verificarAlunosTravados(alunos, diasLimite = 3) {
    if (!N8N_CONFIG.isConfigured()) {
        console.log('[n8n] Webhook não configurado, pulando verificação');
        return;
    }

    const hoje = new Date();
    let notificados = 0;

    for (const aluno of alunos) {
        if (aluno.status === 'travado' || aluno.status === 'risco') {
            const ultimaAtividade = aluno.ultimaAtividade ? new Date(aluno.ultimaAtividade) : null;

            if (ultimaAtividade) {
                const diffDays = Math.ceil((hoje - ultimaAtividade) / (1000 * 60 * 60 * 24));

                if (diffDays >= diasLimite) {
                    await notifyAlunoTravado(aluno, diffDays);
                    notificados++;
                }
            }
        }
    }

    console.log(`[n8n] Verificação concluída: ${notificados} alunos notificados`);
    return notificados;
}

// ============================================
// INICIALIZAÇÃO
// ============================================

export function initN8nIntegration() {
    console.log('[n8n] Serviço de integração iniciado');
    console.log('[n8n] Webhook configurado:', N8N_CONFIG.isConfigured() ? 'Sim' : 'Não');

    // Expõe funções globalmente para debug
    window.n8n = {
        sendToN8n,
        notifyAlunoTravado,
        notifyOnboardingCompleto,
        alertAlunoEmRisco,
        notifyStatusChange,
        notifyNovoAluno,
        verificarAlunosTravados,
        getWebhookHistory,
        isConfigured: N8N_CONFIG.isConfigured
    };
}

export default {
    initN8nIntegration,
    sendToN8n,
    N8N_EVENTS,
    notifyAlunoTravado,
    notifyOnboardingCompleto,
    alertAlunoEmRisco,
    notifyStatusChange,
    notifyNovoAluno,
    verificarAlunosTravados,
    getWebhookHistory
};
