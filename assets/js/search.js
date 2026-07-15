/*
 * FoodExpress - Search Engine (search.js)
 * Live suggestions, recent search history, and search routing
 */

(function () {
  const HISTORY_KEY = 'fe_search_history';

  class FoodExpressSearch {
    constructor() {
      this.searchInput = document.querySelector('.search-input');
      this.searchForm = document.querySelector('.search-form');
      this.searchSuggestions = document.querySelector('.search-suggestions');
      this.historyList = [];
      this.init();
    }

    init() {
      if (!this.searchInput) return;

      this.loadHistory();
      this.bindEvents();
    }

    loadHistory() {
      const saved = localStorage.getItem(HISTORY_KEY);
      this.historyList = saved ? JSON.parse(saved) : ['Pizza', 'Burger', 'Biryani', 'Healthy Food'];
    }

    saveHistory() {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(this.historyList));
    }

    addToHistory(query) {
      if (!query || query.trim() === '') return;
      
      const clean = query.trim();
      // Remove duplicates
      this.historyList = this.historyList.filter(item => item.toLowerCase() !== clean.toLowerCase());
      // Prepend
      this.historyList.unshift(clean);
      // Cap at 6
      if (this.historyList.length > 6) {
        this.historyList.pop();
      }
      this.saveHistory();
    }

    bindEvents() {
      this.searchInput.addEventListener('focus', () => this.showOverlay());
      this.searchInput.addEventListener('input', () => this.handleInput());
      
      // Close overlay on clicking outside
      document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-container') && !e.target.closest('.search-suggestions')) {
          this.hideOverlay();
        }
      });

      if (this.searchForm) {
        this.searchForm.addEventListener('submit', (e) => {
          e.preventDefault();
          this.submitSearch(this.searchInput.value);
        });
      }
      
      // Handle overlay interactions (recent search chips / suggestions)
      if (this.searchSuggestions) {
        this.searchSuggestions.addEventListener('click', (e) => {
          const chip = e.target.closest('.suggestion-chip');
          const suggestionItem = e.target.closest('.suggestion-item');
          const clearBtn = e.target.closest('.clear-history-btn');
          
          if (chip) {
            this.submitSearch(chip.textContent.trim());
          } else if (suggestionItem) {
            const val = suggestionItem.querySelector('.suggestion-title').textContent.trim();
            this.submitSearch(val);
          } else if (clearBtn) {
            e.stopPropagation();
            this.historyList = [];
            this.saveHistory();
            this.showOverlay(); // refresh
          }
        });
      }
    }

    showOverlay() {
      if (!this.searchSuggestions) return;

      const val = this.searchInput.value.trim();
      if (val === '') {
        // Show history
        this.renderHistory();
      } else {
        this.renderSuggestions(val);
      }
      this.searchSuggestions.classList.add('show');
    }

    hideOverlay() {
      if (!this.searchSuggestions) return;
      this.searchSuggestions.classList.remove('show');
    }

    handleInput() {
      const val = this.searchInput.value.trim();
      if (val === '') {
        this.renderHistory();
      } else {
        this.renderSuggestions(val);
      }
    }

    renderHistory() {
      let chipsHtml = this.historyList.map(item => `
        <button class="suggestion-chip">
          <i class="fas fa-history"></i> ${item}
        </button>
      `).join('');

      if (this.historyList.length === 0) {
        chipsHtml = `<p class="search-empty-text">No recent searches</p>`;
      }

      this.searchSuggestions.innerHTML = `
        <div class="suggestions-header">
          <span>Recent Searches</span>
          ${this.historyList.length > 0 ? '<button class="clear-history-btn"><i class="fas fa-trash-alt"></i> Clear</button>' : ''}
        </div>
        <div class="suggestion-chips-grid">
          ${chipsHtml}
        </div>
      `;
    }

    renderSuggestions(query) {
      // Find matches in mock categories or foods if menu database loaded
      let suggestions = [];
      
      if (window.FoodExpressMenu && Array.isArray(window.FoodExpressMenu.items)) {
        const items = window.FoodExpressMenu.items;
        suggestions = items.filter(item => 
          item.title.toLowerCase().includes(query.toLowerCase()) || 
          item.category.toLowerCase().includes(query.toLowerCase()) || 
          item.restaurant.toLowerCase().includes(query.toLowerCase())
        ).slice(0, 5);
      } else {
        // Fallback default tags
        const mockDb = ['Cheese Pizza', 'Veg Burger', 'Chicken Biryani', 'Hakka Noodles', 'Samba Masala Dosa', 'Tacos', 'Chocolate Ice Cream'];
        suggestions = mockDb.filter(item => item.toLowerCase().includes(query.toLowerCase())).slice(0, 5).map(title => ({
          title,
          category: 'Food'
        }));
      }

      if (suggestions.length === 0) {
        this.searchSuggestions.innerHTML = `
          <div class="search-no-results">
            <i class="fas fa-search"></i>
            <p>No results found for "${query}"</p>
          </div>
        `;
        return;
      }

      const itemsHtml = suggestions.map(item => `
        <div class="suggestion-item">
          <i class="fas fa-search icon-muted"></i>
          <div>
            <div class="suggestion-title">${item.title}</div>
            <div class="suggestion-meta">${item.category || item.restaurant}</div>
          </div>
        </div>
      `).join('');

      this.searchSuggestions.innerHTML = `
        <div class="suggestions-list">
          ${itemsHtml}
        </div>
      `;
    }

    submitSearch(query) {
      if (!query || query.trim() === '') return;
      const clean = query.trim();
      this.addToHistory(clean);
      this.hideOverlay();
      
      // Redirect to menu.html with query parameter
      window.location.href = `menu.html?search=${encodeURIComponent(clean)}`;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    window.FoodExpressSearchEngine = new FoodExpressSearch();
  });
})();
