/*
 * FoodExpress - Login Script (login.js)
 * Form validation and simulated authentication sessions
 */

(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    if (!loginForm) return;

    // Check if user is already logged in, redirect to profile
    if (localStorage.getItem('fe_user')) {
      window.location.href = 'profile.html';
      return;
    }

    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const emailInput = document.getElementById('login-email');
      const passInput = document.getElementById('login-password');
      const rememberCheck = document.getElementById('remember-me');

      let isValid = true;

      // Email Validation
      if (!emailInput.value.trim() || !emailInput.value.includes('@')) {
        emailInput.classList.add('is-invalid');
        isValid = false;
      } else {
        emailInput.classList.remove('is-invalid');
      }

      // Password Validation
      if (!passInput.value || passInput.value.length < 6) {
        passInput.classList.add('is-invalid');
        isValid = false;
      } else {
        passInput.classList.remove('is-invalid');
      }

      if (!isValid) {
        FoodExpress.showToast('Please check the highlighted fields', 'error');
        return;
      }

      // Simulate Authentication
      const mockUser = {
        name: 'John Doe',
        email: emailInput.value.trim(),
        phone: '9876543210',
        joinedDate: new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long' }),
        addresses: FoodExpress.getState('ADDRESSES') || []
      };

      localStorage.setItem('fe_user', JSON.stringify(mockUser));
      FoodExpress.showToast('Logged in successfully!');
      
      // Redirect to profile
      setTimeout(() => {
        window.location.href = 'profile.html';
      }, 1500);
    });

    // Clear validation states on input
    document.querySelectorAll('.form-control').forEach(input => {
      input.addEventListener('input', () => {
        input.classList.remove('is-invalid');
      });
    });

    // Social buttons bindings
    document.querySelectorAll('.social-login-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const provider = btn.textContent.trim();
        FoodExpress.showToast(`Logged in via ${provider}`);
        
        const mockUser = {
          name: 'Social User',
          email: 'socialuser@foodexpress.com',
          phone: '9876543210',
          joinedDate: new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long' }),
          addresses: FoodExpress.getState('ADDRESSES') || []
        };
        localStorage.setItem('fe_user', JSON.stringify(mockUser));
        
        setTimeout(() => {
          window.location.href = 'profile.html';
        }, 1500);
      });
    });
  });
})();
