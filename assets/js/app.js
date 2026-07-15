/*
 * FoodExpress - Core Application Script (app.js)
 * Global namespace, state managers, alerts, modals & helpers
 */

// Initialize global namespace
window.FoodExpress = window.FoodExpress || {};

(function () {
  // LocalStorage keys
  const KEYS = {
    USER: 'fe_user',
    CART: 'fe_cart',
    WISHLIST: 'fe_wishlist',
    ORDERS: 'fe_orders',
    ADDRESSES: 'fe_addresses'
  };

  // Toast Notifications Engine
  function initToastContainer() {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }
  }

  FoodExpress.showToast = function (message, type = 'success') {
    initToastContainer();
    const container = document.getElementById('toast-container');
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let iconClass = 'fa-check-circle';
    if (type === 'error') iconClass = 'fa-exclamation-circle';
    if (type === 'info') iconClass = 'fa-info-circle';
    
    toast.innerHTML = `
      <i class="fas ${iconClass}"></i>
      <span>${message}</span>
    `;
    
    container.appendChild(toast);
    
    // Trigger animation frame
    requestAnimationFrame(() => {
      toast.classList.add('show');
    });
    
    // Auto remove after 3s
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        toast.remove();
      }, 300);
    }, 3000);
  };

  // State Helpers
  FoodExpress.getState = function (key) {
    try {
      const val = localStorage.getItem(KEYS[key]);
      return val ? JSON.parse(val) : null;
    } catch (e) {
      console.error("Error reading localStorage state", key, e);
      return null;
    }
  };

  FoodExpress.setState = function (key, value) {
    try {
      localStorage.setItem(KEYS[key], JSON.stringify(value));
      // Dispatch storage event manually for same window triggers
      window.dispatchEvent(new CustomEvent('stateChanged', { detail: { key, value } }));
    } catch (e) {
      console.error("Error writing localStorage state", key, e);
    }
  };

  // Format currency (Rupees style / standard currency format)
  FoodExpress.formatPrice = function (amount) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Global Badges Updates
  FoodExpress.updateGlobalBadges = function () {
    const cart = FoodExpress.getState('CART') || [];
    const wishlist = FoodExpress.getState('WISHLIST') || [];
    
    const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
    const wishlistCount = wishlist.length;
    
    // Update navbar badges
    const cartBadges = document.querySelectorAll('.cart-count-badge');
    const wishlistBadges = document.querySelectorAll('.wishlist-count-badge');
    
    cartBadges.forEach(badge => {
      badge.textContent = cartCount;
      badge.style.display = cartCount > 0 ? 'flex' : 'none';
    });
    
    wishlistBadges.forEach(badge => {
      badge.textContent = wishlistCount;
      badge.style.display = wishlistCount > 0 ? 'flex' : 'none';
    });
  };

  // Setup modals
  FoodExpress.openModal = function (modalId, setupContentCallback) {
    const modal = document.getElementById(modalId);
    if (modal) {
      if (typeof setupContentCallback === 'function') {
        setupContentCallback(modal);
      }
      modal.classList.add('active');
    }
  };

  FoodExpress.closeModal = function (modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('active');
    }
  };

  // Document bootstrap
  document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize State if missing
    if (!FoodExpress.getState('CART')) FoodExpress.setState('CART', []);
    if (!FoodExpress.getState('WISHLIST')) FoodExpress.setState('WISHLIST', []);
    if (!FoodExpress.getState('ORDERS')) FoodExpress.setState('ORDERS', []);
    if (!FoodExpress.getState('ADDRESSES')) {
      FoodExpress.setState('ADDRESSES', [
        { id: 1, name: 'Home', address: 'Plot 42, Green Glen Layout, Outer Ring Road, Bangalore - 560103', phone: '9876543210' },
        { id: 2, name: 'Office', address: 'Floor 12, Tech Park, Whitefield, Bangalore - 560066', phone: '9876543211' }
      ]);
    }

    // Update icons immediately
    FoodExpress.updateGlobalBadges();

    // 2. Sticky Navbar scroll handler
    const header = document.querySelector('header');
    if (header) {
      window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
          header.classList.add('scrolled');
        } else {
          header.classList.remove('scrolled');
        }
      });
    }

    // 3. Mobile Navigation Draw Toggler
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    if (mobileBtn && navLinks) {
      mobileBtn.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        const icon = mobileBtn.querySelector('i');
        if (navLinks.classList.contains('active')) {
          icon.className = 'fas fa-times';
        } else {
          icon.className = 'fas fa-bars';
        }
      });
    }

    // Close mobile drawer when link clicked
    document.querySelectorAll('.nav-links a').forEach(link => {
      link.addEventListener('click', () => {
        if (navLinks && navLinks.classList.contains('active')) {
          navLinks.classList.remove('active');
          if (mobileBtn) {
            mobileBtn.querySelector('i').className = 'fas fa-bars';
          }
        }
      });
    });

    // 4. Back to Top Button
    const backToTop = document.createElement('button');
    backToTop.className = 'back-to-top';
    backToTop.innerHTML = '<i class="fas fa-arrow-up"></i>';
    document.body.appendChild(backToTop);

    window.addEventListener('scroll', () => {
      if (window.scrollY > 400) {
        backToTop.classList.add('show');
      } else {
        backToTop.classList.remove('show');
      }
    });

    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // 5. Button click ripple effects
    document.body.addEventListener('mousedown', (e) => {
      const btn = e.target.closest('.btn, .btn-icon');
      if (btn) {
        const ripple = document.createElement('span');
        ripple.className = 'ripple-effect';
        btn.appendChild(ripple);
        
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        
        setTimeout(() => {
          ripple.remove();
        }, 600);
      }
    });

    // 6. Shared Modal click bindings
    document.querySelectorAll('.modal-overlay').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.closest('.modal-close-btn')) {
          modal.classList.remove('active');
        }
      });
    });

    // 7. Scroll reveal visual loader
    const scrollReveals = document.querySelectorAll('.reveal');
    if (scrollReveals.length > 0) {
      const revealOnScroll = () => {
        scrollReveals.forEach(el => {
          const rect = el.getBoundingClientRect();
          const windowHeight = window.innerHeight;
          if (rect.top < windowHeight * 0.9) {
            el.classList.add('active');
          }
        });
      };
      
      window.addEventListener('scroll', revealOnScroll);
      revealOnScroll(); // trigger initial checks
    }
  });

  // Listen to state changes from other JS scripts
  window.addEventListener('stateChanged', (e) => {
    if (e.detail.key === 'CART' || e.detail.key === 'WISHLIST') {
      FoodExpress.updateGlobalBadges();
    }
  });
})();
