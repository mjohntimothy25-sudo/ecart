/*
 * FoodExpress - Theme Manager (theme.js)
 * Light / Dark Mode Toggle and persistence
 */

(function () {
  const THEME_KEY = 'fe_theme';
  
  function getPreferredTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme) {
      return savedTheme;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
    updateThemeToggleIcons(theme);
  }
  
  function updateThemeToggleIcons(theme) {
    const toggles = document.querySelectorAll('.theme-toggle-btn i');
    toggles.forEach(icon => {
      if (theme === 'dark') {
        icon.className = 'fas fa-sun';
      } else {
        icon.className = 'fas fa-moon';
      }
    });
  }
  
  // Apply preference immediately to avoid layout flash
  const initialTheme = getPreferredTheme();
  applyTheme(initialTheme);
  
  // Set up listeners once DOM is ready
  document.addEventListener('DOMContentLoaded', () => {
    updateThemeToggleIcons(initialTheme);
    
    // Setup theme button click handler
    document.body.addEventListener('click', (e) => {
      const btn = e.target.closest('.theme-toggle-btn');
      if (btn) {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        applyTheme(newTheme);
        
        // Dispatch custom event for other modules
        window.dispatchEvent(new CustomEvent('themeChanged', { detail: { theme: newTheme } }));
        
        if (window.FoodExpress && typeof window.FoodExpress.showToast === 'function') {
          window.FoodExpress.showToast(`Switched to ${newTheme} mode`, 'info');
        }
      }
    });
  });
  
  // Expose global API
  window.FoodExpressTheme = {
    getTheme: () => document.documentElement.getAttribute('data-theme') || 'light',
    setTheme: (theme) => applyTheme(theme)
  };
})();
