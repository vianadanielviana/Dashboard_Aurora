/**
 * Supabase Client Configuration
 * Uses environment variables from .env
 */

import { createClient } from '@supabase/supabase-js';
import { notifyNovoAluno, notifyStatusChange } from './n8nIntegration.js';

// Supabase configuration from environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Supabase client instance
let supabase = null;

/**
 * Initialize Supabase client
 */
export async function initSupabase() {
    if (!supabaseUrl || !supabaseAnonKey) {
        console.warn('⚠️ Supabase credentials not configured. Using mock data.');
        return null;
    }

    supabase = createClient(supabaseUrl, supabaseAnonKey);

    // Test connection
    const { data, error } = await supabase.from('aluno_acompanhamento').select('count', { count: 'exact', head: true });

    if (error) {
        console.warn('⚠️ Could not connect to Supabase:', error.message);
        return null;
    }

    return supabase;
}

/**
 * Get all students from database (using aluno_acompanhamento table)
 */
export async function getStudents() {
    if (!supabase) {
        // Return mock data if Supabase not configured
        return getMockStudents();
    }

    const { data, error } = await supabase
        .from('aluno_acompanhamento')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching students:', error);
        return getMockStudents();
    }

    // Map aluno_acompanhamento fields to dashboard format
    return data.map(aluno => {
        // Calculate onboarding days from data_compra
        const dataCompra = new Date(aluno.data_compra);
        const hoje = new Date();
        const diffTime = Math.abs(hoje - dataCompra);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        // Calculate score based on status and follow_ups
        let score = 50; // Base score
        if (aluno.status === 'engajado') score = 85;
        else if (aluno.status === 'empenhado') score = 75;
        else if (aluno.status === 'travado') score = 45;
        else if (aluno.status === 'risco') score = 25;
        else if (aluno.status === 'concluido') score = 100;

        return {
            id: aluno.id,
            name: aluno.nome,
            email: aluno.telefone,
            status: aluno.status || 'empenhado',
            onboarding_days: diffDays,
            follow_ups: aluno.quantidade_follow_up || 0,
            next_follow_up: aluno.follow_up, // Data do próximo follow-up
            score: score,
            resumo: aluno.resumo,
            status_acompanhamento: aluno.status_acompanhamento
        };
    });
}

/**
 * Get activity data for bar chart (Dias de Onboarding por aluno)
 */
export async function getActivities() {
    if (!supabase) {
        return getMockActivities();
    }

    const { data, error } = await supabase
        .from('aluno_acompanhamento')
        .select('data_compra');

    if (error) {
        console.error('Error fetching activities:', error);
        return getMockActivities();
    }

    // Calculate onboarding days for each student and count by ranges
    const hoje = new Date();
    const dayRanges = [0, 0, 0, 0, 0, 0, 0]; // 7 ranges

    data.forEach(aluno => {
        if (aluno.data_compra) {
            const dataCompra = new Date(aluno.data_compra);
            const diffTime = Math.abs(hoje - dataCompra);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            // Group by ranges: 1-7, 8-14, 15-21, 22-28, 29-35, 36-42, 43+
            if (diffDays <= 7) dayRanges[0]++;
            else if (diffDays <= 14) dayRanges[1]++;
            else if (diffDays <= 21) dayRanges[2]++;
            else if (diffDays <= 28) dayRanges[3]++;
            else if (diffDays <= 35) dayRanges[4]++;
            else if (diffDays <= 42) dayRanges[5]++;
            else dayRanges[6]++;
        }
    });

    return dayRanges;
}

/**
 * Get status counts for doughnut chart
 */
export async function getStatusCounts() {
    if (!supabase) {
        return getMockStatusCounts();
    }

    const { data, error } = await supabase
        .from('aluno_acompanhamento')
        .select('status');

    if (error) {
        console.error('Error fetching status counts:', error);
        return getMockStatusCounts();
    }

    // Count by status
    const counts = {
        empenhado: 0,
        engajado: 0,
        travado: 0,
        risco: 0,
        concluido: 0
    };

    data.forEach(student => {
        if (counts.hasOwnProperty(student.status)) {
            counts[student.status]++;
        }
    });

    return counts;
}

/**
 * Subscribe to real-time updates
 */
export function subscribeToUpdates(callback) {
    if (!supabase) return null;

    return supabase
        .channel('aluno-changes')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'aluno_acompanhamento' }, callback)
        .subscribe();
}

// ============================================
// MOCK DATA (used when Supabase not configured)
// ============================================

function getMockStudents() {
    return [
        { id: 1, name: 'Ana Silva', status: 'engajado', onboarding_days: 3, follow_ups: 2, score: 85 },
        { id: 2, name: 'Bruno Costa', status: 'empenhado', onboarding_days: 5, follow_ups: 4, score: 92 },
        { id: 3, name: 'Carla Oliveira', status: 'travado', onboarding_days: 7, follow_ups: 6, score: 45 },
        { id: 4, name: 'Daniel Santos', status: 'risco', onboarding_days: 10, follow_ups: 8, score: 30 },
        { id: 5, name: 'Elena Rodrigues', status: 'concluido', onboarding_days: 2, follow_ups: 1, score: 98 },
        { id: 6, name: 'Fernando Lima', status: 'engajado', onboarding_days: 4, follow_ups: 3, score: 78 },
        { id: 7, name: 'Gabriela Pereira', status: 'empenhado', onboarding_days: 6, follow_ups: 5, score: 88 },
        { id: 8, name: 'Henrique Alves', status: 'travado', onboarding_days: 8, follow_ups: 7, score: 52 }
    ];
}

function getMockActivities() {
    return [
        { day_of_week: 'Seg', value: 45 },
        { day_of_week: 'Ter', value: 70 },
        { day_of_week: 'Qua', value: 30 },
        { day_of_week: 'Qui', value: 85 },
        { day_of_week: 'Sex', value: 50 },
        { day_of_week: 'Sáb', value: 95 },
        { day_of_week: 'Dom', value: 60 }
    ];
}

function getMockStatusCounts() {
    return {
        empenhado: 2,
        engajado: 2,
        travado: 2,
        risco: 1,
        concluido: 1
    };
}

// ============================================
// CRUD OPERATIONS WITH n8n INTEGRATION
// ============================================

/**
 * Create a new student
 * @param {object} alunoData - Student data
 * @returns {object} - Created student
 */
export async function createStudent(alunoData) {
    const newAluno = {
        nome: alunoData.nome,
        telefone: alunoData.telefone || alunoData.email,
        status: alunoData.status || 'empenhado',
        data_compra: alunoData.data_compra || new Date().toISOString(),
        resumo: alunoData.resumo || '',
        status_acompanhamento: alunoData.status_acompanhamento || 'Aguardando início',
        quantidade_follow_up: 0
    };

    if (supabase) {
        const { data, error } = await supabase
            .from('aluno_acompanhamento')
            .insert([newAluno])
            .select()
            .single();

        if (error) {
            console.error('Error creating student:', error);
            return null;
        }

        // Notify n8n about new student
        await notifyNovoAluno({
            id: data.id,
            nome: data.nome,
            email: data.telefone,
            telefone: data.telefone,
            status: data.status,
            dataInicio: data.data_compra
        });

        return data;
    }

    // Mock mode
    const mockAluno = { id: Date.now(), ...newAluno };
    await notifyNovoAluno({
        id: mockAluno.id,
        nome: mockAluno.nome,
        email: mockAluno.telefone,
        status: mockAluno.status
    });
    return mockAluno;
}

/**
 * Update student status
 * @param {number} studentId - Student ID
 * @param {string} newStatus - New status
 * @param {object} additionalData - Additional data to update
 * @returns {object} - Updated student
 */
export async function updateStudentStatus(studentId, newStatus, additionalData = {}) {
    // First, get current student data
    let currentStudent = null;
    let oldStatus = null;

    if (supabase) {
        const { data: existing } = await supabase
            .from('aluno_acompanhamento')
            .select('*')
            .eq('id', studentId)
            .single();

        if (existing) {
            currentStudent = existing;
            oldStatus = existing.status;
        }
    }

    const updateData = {
        status: newStatus,
        ...additionalData
    };

    if (supabase) {
        const { data, error } = await supabase
            .from('aluno_acompanhamento')
            .update(updateData)
            .eq('id', studentId)
            .select()
            .single();

        if (error) {
            console.error('Error updating student:', error);
            return null;
        }

        // Notify n8n about status change
        if (oldStatus !== newStatus) {
            await notifyStatusChange({
                id: data.id,
                nome: data.nome,
                email: data.telefone,
                telefone: data.telefone,
                status: data.status,
                dataInicio: data.data_compra
            }, oldStatus, newStatus);
        }

        return data;
    }

    // Mock mode - notify anyway for testing
    await notifyStatusChange({
        id: studentId,
        nome: 'Aluno Teste',
        email: 'teste@email.com',
        status: newStatus
    }, oldStatus || 'empenhado', newStatus);

    return { id: studentId, status: newStatus };
}

/**
 * Update student data
 * @param {number} studentId - Student ID
 * @param {object} updateData - Data to update
 * @returns {object} - Updated student
 */
export async function updateStudent(studentId, updateData) {
    if (supabase) {
        const { data, error } = await supabase
            .from('aluno_acompanhamento')
            .update(updateData)
            .eq('id', studentId)
            .select()
            .single();

        if (error) {
            console.error('Error updating student:', error);
            return null;
        }

        return data;
    }

    return { id: studentId, ...updateData };
}

/**
 * Delete student
 * @param {number} studentId - Student ID
 * @returns {boolean} - Success
 */
export async function deleteStudent(studentId) {
    if (supabase) {
        const { error } = await supabase
            .from('aluno_acompanhamento')
            .delete()
            .eq('id', studentId);

        if (error) {
            console.error('Error deleting student:', error);
            return false;
        }

        return true;
    }

    return true;
}

/**
 * Get single student by ID
 * @param {number} studentId - Student ID
 * @returns {object} - Student data
 */
export async function getStudentById(studentId) {
    if (supabase) {
        const { data, error } = await supabase
            .from('aluno_acompanhamento')
            .select('*')
            .eq('id', studentId)
            .single();

        if (error) {
            console.error('Error fetching student:', error);
            return null;
        }

        return data;
    }

    return null;
}

// Export client for direct access if needed
export { supabase };
