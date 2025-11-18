import { supabase, createUserProfile } from './supabase.js';
import { initTheme, setupThemeToggle } from './theme.js';

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  setupThemeToggle();

  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');

  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }

  if (signupForm) {
    signupForm.addEventListener('submit', handleSignup);
  }
});

async function handleLogin(e) {
  e.preventDefault();

  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const errorDiv = document.getElementById('loginError');
  const buttonText = document.getElementById('loginButtonText');

  errorDiv.textContent = '';
  buttonText.textContent = 'Logging in...';

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password
    });

    if (error) throw error;

    window.location.href = '/dashboard.html';
  } catch (error) {
    errorDiv.textContent = error.message || 'Login failed. Please try again.';
    buttonText.textContent = 'Login';
  }
}

async function handleSignup(e) {
  e.preventDefault();

  const username = document.getElementById('username').value;
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const confirmPassword = document.getElementById('confirmPassword').value;
  const errorDiv = document.getElementById('signupError');
  const buttonText = document.getElementById('signupButtonText');

  errorDiv.textContent = '';

  if (password !== confirmPassword) {
    errorDiv.textContent = 'Passwords do not match';
    return;
  }

  if (password.length < 6) {
    errorDiv.textContent = 'Password must be at least 6 characters';
    return;
  }

  buttonText.textContent = 'Creating account...';

  try {
    const { data, error } = await supabase.auth.signUp({
      email: email,
      password: password
    });

    if (error) throw error;

    if (data.user) {
      await createUserProfile(data.user.id, username);
      window.location.href = '/dashboard.html';
    }
  } catch (error) {
    errorDiv.textContent = error.message || 'Signup failed. Please try again.';
    buttonText.textContent = 'Create Account';
  }
}