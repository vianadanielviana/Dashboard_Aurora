/**
 * Authentication Module
 * Handles user login, logout, and session management with Supabase Auth
 */

import { createClient } from '@supabase/supabase-js';

// Supabase configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

let supabase = null;

/**
 * Initialize Supabase client for auth
 */
function getSupabase() {
    if (!supabase && supabaseUrl && supabaseAnonKey) {
        supabase = createClient(supabaseUrl, supabaseAnonKey);
    }
    return supabase;
}

/**
 * Sign up a new user
 * @param {string} email - User email
 * @param {string} password - User password
 * @param {object} metadata - Additional user metadata (name, etc.)
 * @returns {object} - { user, error }
 */
export async function signUp(email, password, metadata = {}) {
    const client = getSupabase();
    if (!client) {
        return { user: null, error: { message: 'Supabase não configurado' } };
    }

    const { data, error } = await client.auth.signUp({
        email,
        password,
        options: {
            data: metadata
        }
    });

    return { user: data?.user, session: data?.session, error };
}

/**
 * Sign in with email and password
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {object} - { user, session, error }
 */
export async function signIn(email, password) {
    const client = getSupabase();
    if (!client) {
        return { user: null, error: { message: 'Supabase não configurado' } };
    }

    const { data, error } = await client.auth.signInWithPassword({
        email,
        password
    });

    return { user: data?.user, session: data?.session, error };
}

/**
 * Sign in with Google OAuth
 * @returns {object} - { error }
 */
export async function signInWithGoogle() {
    const client = getSupabase();
    if (!client) {
        return { error: { message: 'Supabase não configurado' } };
    }

    const { data, error } = await client.auth.signInWithOAuth({
        provider: 'google',
        options: {
            redirectTo: `${window.location.origin}/`
        }
    });

    return { data, error };
}

/**
 * Sign out current user
 * @returns {object} - { error }
 */
export async function signOut() {
    const client = getSupabase();
    if (!client) {
        return { error: null };
    }

    const { error } = await client.auth.signOut();
    return { error };
}

/**
 * Get current user
 * @returns {object} - { user, error }
 */
export async function getCurrentUser() {
    const client = getSupabase();
    if (!client) {
        return { user: null, error: null };
    }

    const { data: { user }, error } = await client.auth.getUser();
    return { user, error };
}

/**
 * Get current session
 * @returns {object} - { session, error }
 */
export async function getSession() {
    const client = getSupabase();
    if (!client) {
        return { session: null, error: null };
    }

    const { data: { session }, error } = await client.auth.getSession();
    return { session, error };
}

/**
 * Check if user is authenticated
 * @returns {boolean}
 */
export async function isAuthenticated() {
    const { session } = await getSession();
    return !!session;
}

/**
 * Listen to auth state changes
 * @param {function} callback - Callback function (event, session)
 * @returns {object} - Subscription object with unsubscribe method
 */
export function onAuthStateChange(callback) {
    const client = getSupabase();
    if (!client) {
        return { data: { subscription: { unsubscribe: () => { } } } };
    }

    return client.auth.onAuthStateChange(callback);
}

/**
 * Send password reset email
 * @param {string} email - User email
 * @returns {object} - { error }
 */
export async function resetPassword(email) {
    const client = getSupabase();
    if (!client) {
        return { error: { message: 'Supabase não configurado' } };
    }

    const { error } = await client.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`
    });

    return { error };
}

/**
 * Update user password
 * @param {string} newPassword - New password
 * @returns {object} - { user, error }
 */
export async function updatePassword(newPassword) {
    const client = getSupabase();
    if (!client) {
        return { user: null, error: { message: 'Supabase não configurado' } };
    }

    const { data, error } = await client.auth.updateUser({
        password: newPassword
    });

    return { user: data?.user, error };
}

/**
 * Initialize auth and check session
 * Redirects to login if not authenticated
 */
export async function initAuth() {
    const isLoggedIn = await isAuthenticated();

    // Get current page
    const currentPath = window.location.pathname;
    const isLoginPage = currentPath.includes('login.html');

    if (!isLoggedIn && !isLoginPage) {
        // Redirect to login if not authenticated and not on login page
        window.location.href = '/login.html';
        return false;
    }

    if (isLoggedIn && isLoginPage) {
        // Redirect to dashboard if authenticated and on login page
        window.location.href = '/';
        return true;
    }

    return isLoggedIn;
}

/**
 * Render login form HTML
 */
export function renderLoginForm() {
    return `
        <div class="login-container">
            <div class="login-card">
                <div class="login-header">
                    <div class="login-logo">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                            <path d="M2 17l10 5 10-5"/>
                            <path d="M2 12l10 5 10-5"/>
                        </svg>
                    </div>
                    <h1 class="login-title">Academia Lendária</h1>
                    <p class="login-subtitle">Faça login para acessar o dashboard</p>
                </div>
                
                <form id="loginForm" class="login-form">
                    <div class="form-group">
                        <label for="loginEmail">E-mail</label>
                        <div class="input-wrapper">
                            <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                                <polyline points="22,6 12,13 2,6"/>
                            </svg>
                            <input type="email" id="loginEmail" name="email" placeholder="seu@email.com" required>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label for="loginPassword">Senha</label>
                        <div class="input-wrapper">
                            <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                            </svg>
                            <input type="password" id="loginPassword" name="password" placeholder="••••••••" required>
                            <button type="button" class="password-toggle" id="togglePassword">
                                <svg class="eye-open" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                                    <circle cx="12" cy="12" r="3"/>
                                </svg>
                                <svg class="eye-closed" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:none">
                                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                                    <line x1="1" y1="1" x2="23" y2="23"/>
                                </svg>
                            </button>
                        </div>
                    </div>
                    
                    <div class="form-options">
                        <label class="remember-me">
                            <input type="checkbox" id="rememberMe">
                            <span class="checkmark"></span>
                            Lembrar de mim
                        </label>
                        <a href="#" class="forgot-password" id="forgotPasswordLink">Esqueceu a senha?</a>
                    </div>
                    
                    <button type="submit" class="login-btn" id="loginBtn">
                        <span class="btn-text">Entrar</span>
                        <span class="btn-loader" style="display:none">
                            <svg class="spinner" viewBox="0 0 24 24">
                                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" fill="none" stroke-dasharray="31.4" stroke-dashoffset="10"/>
                            </svg>
                        </span>
                    </button>
                </form>
                
                <div class="login-divider">
                    <span>ou</span>
                </div>
                
                <div class="social-login">
                    <button type="button" class="social-btn google-btn" disabled title="Em breve">
                        <svg viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                        </svg>
                        Google
                    </button>
                </div>
                
                <div class="login-footer">
                    <p>Não tem uma conta? <a href="#" id="signupLink">Cadastre-se</a></p>
                </div>
            </div>
            
            <div class="login-background">
                <div class="bg-gradient"></div>
                <div class="bg-pattern"></div>
            </div>
        </div>
        
        <div id="loginToast" class="login-toast"></div>
    `;
}

/**
 * Initialize login page interactions
 */
export function initLoginPage() {
    const form = document.getElementById('loginForm');
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('loginPassword');
    const forgotPasswordLink = document.getElementById('forgotPasswordLink');
    const signupLink = document.getElementById('signupLink');

    // Toggle password visibility
    if (togglePassword) {
        togglePassword.addEventListener('click', () => {
            const eyeOpen = togglePassword.querySelector('.eye-open');
            const eyeClosed = togglePassword.querySelector('.eye-closed');

            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                eyeOpen.style.display = 'none';
                eyeClosed.style.display = 'block';
            } else {
                passwordInput.type = 'password';
                eyeOpen.style.display = 'block';
                eyeClosed.style.display = 'none';
            }
        });
    }

    // Handle form submission
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            const loginBtn = document.getElementById('loginBtn');
            const btnText = loginBtn.querySelector('.btn-text');
            const btnLoader = loginBtn.querySelector('.btn-loader');

            // Show loading state
            loginBtn.disabled = true;
            btnText.style.display = 'none';
            btnLoader.style.display = 'flex';

            try {
                const { user, error } = await signIn(email, password);

                if (error) {
                    showLoginToast(getErrorMessage(error), 'error');
                } else if (user) {
                    showLoginToast('Login realizado com sucesso!', 'success');
                    setTimeout(() => {
                        window.location.href = '/';
                    }, 1000);
                }
            } catch (err) {
                showLoginToast('Erro ao fazer login. Tente novamente.', 'error');
            } finally {
                // Hide loading state
                loginBtn.disabled = false;
                btnText.style.display = 'block';
                btnLoader.style.display = 'none';
            }
        });
    }

    // Handle forgot password
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', async (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;

            if (!email) {
                showLoginToast('Digite seu e-mail para recuperar a senha', 'warning');
                document.getElementById('loginEmail').focus();
                return;
            }

            const { error } = await resetPassword(email);

            if (error) {
                showLoginToast(getErrorMessage(error), 'error');
            } else {
                showLoginToast('E-mail de recuperação enviado!', 'success');
            }
        });
    }

    // Handle signup link
    if (signupLink) {
        signupLink.addEventListener('click', (e) => {
            e.preventDefault();
            showLoginToast('Funcionalidade de cadastro em breve!', 'info');
        });
    }
}

/**
 * Show toast notification on login page
 */
function showLoginToast(message, type = 'info') {
    const toast = document.getElementById('loginToast');
    if (!toast) return;

    toast.textContent = message;
    toast.className = `login-toast show ${type}`;

    setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
}

/**
 * Get user-friendly error message
 */
function getErrorMessage(error) {
    const messages = {
        'Invalid login credentials': 'E-mail ou senha inválidos',
        'Email not confirmed': 'E-mail não confirmado. Verifique sua caixa de entrada.',
        'User not found': 'Usuário não encontrado',
        'Invalid email': 'E-mail inválido',
        'Signup requires a valid password': 'Senha inválida',
        'Password should be at least 6 characters': 'A senha deve ter pelo menos 6 caracteres'
    };

    return messages[error.message] || error.message || 'Erro desconhecido';
}

export { getSupabase };
