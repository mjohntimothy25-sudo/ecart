/*
 * FoodExpress - Signup Toggler & Password Strength validator (signup.js)
 * Live strength indicators, match checks, and new session creation
 */

(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const signupForm = document.getElementById('signup-form');
    const passInput = document.getElementById('signup-password');
    const strengthBar = document.getElementById('password-strength-bar');
    const strengthText = document.getElementById('password-strength-text');

    if (!signupForm) return;

    // Check if user is already logged in
    if (localStorage.getItem('fe_user')) {
      window.location.href = 'profile.html';
      return;
    }

    // Live Password Strength Check
    if (passInput && strengthBar && strengthText) {
      passInput.addEventListener('input', () => {
        const val = passInput.value;
        let score = 0;
        
        if (val.length >= 6) score += 1;
        if (val.length >= 8) score += 1;
        if (/[A-Z]/.test(val)) score += 1;
        if (/[0-9]/.test(val)) score += 1;
        if (/[^A-Za-z0-9]/.test(val)) score += 1;

        // Reset
        strengthBar.style.width = '0%';
        strengthBar.style.backgroundColor = 'transparent';
        strengthText.textContent = '';

        if (val.length === 0) return;

        if (score <= 2) {
          strengthBar.style.width = '33%';
          strengthBar.style.backgroundColor = 'var(--nonveg)';
          strengthText.textContent = 'Weak Password';
          strengthText.style.color = 'var(--nonveg)';
        } else if (score <= 4) {
          strengthBar.style.width = '66%';
          strengthBar.style.backgroundColor = 'var(--star)';
          strengthText.textContent = 'Medium Password';
          strengthText.style.color = 'var(--star)';
        } else {
          strengthBar.style.width = '100%';
          strengthBar.style.backgroundColor = 'var(--secondary)';
          strengthText.textContent = 'Strong Password';
          strengthText.style.color = 'var(--secondary)';
        }
      });
    }

    // Submit Validation
    signupForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameInput = document.getElementById('signup-name');
      const emailInput = document.getElementById('signup-email');
      const confirmInput = document.getElementById('signup-confirm-password');
      const termsCheck = document.getElementById('signup-terms');

      let isValid = true;

      // Name Verification
      if (!nameInput.value.trim()) {
        nameInput.classList.add('is-invalid');
        isValid = false;
      } else {
        nameInput.classList.remove('is-invalid');
      }

      // Email Verification
      if (!emailInput.value.trim() || !emailInput.value.includes('@')) {
        emailInput.classList.add('is-invalid');
        isValid = false;
      } else {
        emailInput.classList.remove('is-invalid');
      }

      // Password Verification
      if (!passInput.value || passInput.value.length < 6) {
        passInput.classList.add('is-invalid');
        isValid = false;
      } else {
        passInput.classList.remove('is-invalid');
      }

      // Confirm Password check
      if (passInput.value !== confirmInput.value) {
        confirmInput.classList.add('is-invalid');
        isValid = false;
      } else {
        confirmInput.classList.remove('is-invalid');
      }

      // Terms validation
      if (termsCheck && !termsCheck.checked) {
        FoodExpress.showToast('You must accept the terms & conditions!', 'error');
        isValid = false;
      }

      if (!isValid) {
        return;
      }

      // Register mock user
      const mockUser = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        phone: '9876543210',
        joinedDate: new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long' }),
        addresses: FoodExpress.getState('ADDRESSES') || []
      };

      localStorage.setItem('fe_user', JSON.stringify(mockUser));
      FoodExpress.showToast('Account created successfully!');
      
      // Redirect to profile
      setTimeout(() => {
        window.location.href = 'profile.html';
      }, 1500);
    });

    // Clear validation states
    document.querySelectorAll('.form-control').forEach(input => {
      input.addEventListener('input', () => {
        input.classList.remove('is-invalid');
      });
    });
  });
})();
