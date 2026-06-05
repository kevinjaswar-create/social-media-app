// ============================================================
//  Auth — Register & Login
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  // If already logged in, redirect
  if (localStorage.getItem('token')) {
    window.location.href = '../index.html';
    return;
  }

  const isLogin = document.body.dataset.page === 'login';

  if (isLogin) {
    initLoginPage();
  } else {
    initRegisterPage();
  }
});

function initLoginPage() {
  const form = document.getElementById('loginForm');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const submitBtn = document.getElementById('submitBtn');
  const errorMsg = document.getElementById('errorMsg');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearError(errorMsg);

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
      showError(errorMsg, 'Please fill in all fields.');
      return;
    }

    setLoading(submitBtn, true);
    try {
      const data = await api.auth.login({ email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      showToast('Welcome back, ' + data.user.username + '! 👋', 'success');
      setTimeout(() => { window.location.href = '../index.html'; }, 600);
    } catch (err) {
      showError(errorMsg, err.message);
    } finally {
      setLoading(submitBtn, false);
    }
  });
}

function initRegisterPage() {
  const form = document.getElementById('registerForm');
  const submitBtn = document.getElementById('submitBtn');
  const errorMsg = document.getElementById('errorMsg');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearError(errorMsg);

    const username = document.getElementById('username').value.trim();
    const email    = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirm  = document.getElementById('confirmPassword').value;

    if (!username || !email || !password || !confirm) {
      showError(errorMsg, 'Please fill in all fields.');
      return;
    }
    if (password !== confirm) {
      showError(errorMsg, 'Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      showError(errorMsg, 'Password must be at least 6 characters.');
      return;
    }

    setLoading(submitBtn, true);
    try {
      const data = await api.auth.register({ username, email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      showToast('Account created! Welcome to Pulse 🎉', 'success');
      setTimeout(() => { window.location.href = '../index.html'; }, 700);
    } catch (err) {
      showError(errorMsg, err.message);
    } finally {
      setLoading(submitBtn, false);
    }
  });
}

// ── Helpers ──────────────────────────────────────────────────
function showError(el, msg) {
  el.textContent = msg;
  el.classList.add('show');
}

function clearError(el) {
  el.textContent = '';
  el.classList.remove('show');
}

function setLoading(btn, loading) {
  if (loading) {
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner-sm"></span>`;
  } else {
    btn.disabled = false;
    btn.innerHTML = btn.dataset.label || 'Submit';
  }
}

// Toast (for auth pages)
function showToast(message, type = 'info') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = {
    success: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>`,
    error:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
    info:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
  };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type]}</span><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('hide');
    toast.addEventListener('animationend', () => toast.remove());
  }, 3500);
}
