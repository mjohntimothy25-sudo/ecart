/*
 * FoodExpress - Menu Database & Menu Page Renderer (menu.js)
 * 105 unique food items, filters, sorts, pagination, and quick views
 */

window.FoodExpressMenu = window.FoodExpressMenu || {};

(function () {
  const CATEGORIES = [
    { name: 'Pizza', icon: 'fa-pizza-slice', image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop&q=60' },
    { name: 'Burger', icon: 'fa-hamburger', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=60' },
    { name: 'Biryani', icon: 'fa-drumstick-bite', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500&auto=format&fit=crop&q=60' },
    { name: 'Chinese', icon: 'fa-bowl-rice', image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500&auto=format&fit=crop&q=60' },
    { name: 'South Indian', icon: 'fa-blender', image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=500&auto=format&fit=crop&q=60' },
    { name: 'North Indian', icon: 'fa-mortar-pestle', image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=500&auto=format&fit=crop&q=60' },
    { name: 'Italian', icon: 'fa-plate-wheat', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&auto=format&fit=crop&q=60' },
    { name: 'Mexican', icon: 'fa-pepper-hot', image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=500&auto=format&fit=crop&q=60' },
    { name: 'Desserts', icon: 'fa-cookie-bite', image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=500&auto=format&fit=crop&q=60' },
    { name: 'Ice Cream', icon: 'fa-ice-cream', image: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=500&auto=format&fit=crop&q=60' },
    { name: 'Coffee', icon: 'fa-coffee', image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=500&auto=format&fit=crop&q=60' },
    { name: 'Drinks', icon: 'fa-glass-water', image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500&auto=format&fit=crop&q=60' },
    { name: 'Healthy Food', icon: 'fa-leaf', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&auto=format&fit=crop&q=60' },
    { name: 'Seafood', icon: 'fa-fish', image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=500&auto=format&fit=crop&q=60' },
    { name: 'BBQ', icon: 'fa-fire-burner', image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=500&auto=format&fit=crop&q=60' }
  ];

  const RESTAURANTS = [
    'Pizza Hut Express', 'Burger King', 'Biryani Zone', 'Wok Hei Chinese', 'Udupi Upahar',
    'Punjab Bistro', 'Little Italy', 'Taco Bell Club', 'Sweet Tooth Bakers', 'Milky Way Shakes',
    'Starbucks Reserve', 'Cafe Coffee Day', 'Salad Days', 'Fisherman Wharf', 'BBQ Nation'
  ];

  const FOOD_VARIANTS = {
    'Pizza': ['Margherita', 'Double Cheese', 'Veggie Supreme', 'Pepperoni Delite', 'Paneer Tikka', 'BBQ Chicken', 'Mushroom Truffle'],
    'Burger': ['Classic Veggie', 'Cheese Burst', 'Spicy Paneer', 'Crispy Chicken', 'Smoky BBQ Beef', 'Double Patty Monster', 'Vegan Quinoa'],
    'Biryani': ['Hyderabadi Veg', 'Lucknowi Chicken', 'Egg Dum', 'Premium Mutton', 'Kolkata Chicken', 'Paneer Tikka', 'Ambur Special'],
    'Chinese': ['Hakka Noodles', 'Manchurian Balls', 'Schezwan Fried Rice', 'Chilli Chicken', 'Spring Rolls', 'Dim Sum Platter', 'Kung Pao Tofu'],
    'South Indian': ['Sambar Idli Duo', 'Masala Dosa', 'Onion Uttapam', 'Rava Kesari', 'Medu Vada Platter', 'Appam Kurma', 'Lemon Rice Deluxe'],
    'North Indian': ['Paneer Butter Masala', 'Dal Makhani', 'Butter Naan Basket', 'Chole Bhature', 'Kadai Chicken', 'Malai Kofta', 'Jeera Rice Special'],
    'Italian': ['Penne Alfredo', 'Spaghetti Bolognese', 'Lasagna Supreme', 'Basil Pesto Pasta', 'Mushroom Risotto', 'Garlic Bread sticks', 'Bruschetta Trio'],
    'Mexican': ['Cheesy Quesadillas', 'Soft Shell Tacos', 'Loaded Nachos Platter', 'Veg Burrito Bowl', 'Chilli Con Carne', 'Enchiladas', 'Churros Chocolate'],
    'Desserts': ['Warm Choco Lava', 'Red Velvet Pastry', 'Blueberry Cheesecake', 'Chocolate Brownie', 'Apple Pie Slice', 'Tiramisu Cup', 'Macarons Box'],
    'Ice Cream': ['Vanilla Bean scoop', 'Dark Chocolate Fudge', 'Mango Sorbet', 'Strawberry Swirl', 'Butterscotch Caramel', 'Mint Chocolate Chip', 'Rocky Road Cup'],
    'Coffee': ['Espresso Shot', 'Cafe Latte', 'Caramel Macchiato', 'Cold Brew Stout', 'Cappuccino Supreme', 'Mocha Frappuccino', 'Irish Coffee Style'],
    'Drinks': ['Fresh Lime Soda', 'Virgin Mojito', 'Iced Lemon Tea', 'Fruit Punch', 'Pineapple Juice', 'Coca Cola Can', 'Sparkling Tonic'],
    'Healthy Food': ['Avocado Salad', 'Quinoa Buddha Bowl', 'Grilled Tofu Plate', 'Fruit Salad Platter', 'Boiled Sprouts Bowl', 'Keto Paneer Wrap', 'Sautéed Vegetables'],
    'Seafood': ['Golden Fish Finger', 'Butter Garlic Prawns', 'Tandoori Fish tikka', 'Crab Masala Fry', 'Grilled Salmon steak', 'Calamari Rings', 'Lobster Thermidor'],
    'BBQ': ['Smoked Ribs Platter', 'BBQ Chicken Wings', 'Grilled Paneer Skewers', 'Smoked Pork Chops', 'Charred Corn cob', 'Pulled Chicken Burger', 'BBQ Sausage Fest']
  };

  // PROGRAMMATIC GENERATOR OF 105 UNIQUE ITEMS (15 categories * 7 variants)
  function generateMenu() {
    const list = [];
    let id = 1;
    
    CATEGORIES.forEach((cat) => {
      const variants = FOOD_VARIANTS[cat.name];
      variants.forEach((vTitle, index) => {
        const rating = (4.0 + Math.random() * 0.9).toFixed(1);
        const deliveryTime = 15 + Math.floor(Math.random() * 6) * 5; // 15 to 45 mins
        const price = 99 + Math.floor(Math.random() * 9) * 50; // 99 to 499 INR
        const discount = Math.random() > 0.4 ? Math.floor(Math.random() * 5) * 10 : 0; // 0% to 40%
        const isVeg = !vTitle.toLowerCase().includes('chicken') && 
                      !vTitle.toLowerCase().includes('mutton') && 
                      !vTitle.toLowerCase().includes('pork') && 
                      !vTitle.toLowerCase().includes('beef') && 
                      !vTitle.toLowerCase().includes('fish') && 
                      !vTitle.toLowerCase().includes('prawns') && 
                      !vTitle.toLowerCase().includes('crab') && 
                      !vTitle.toLowerCase().includes('seafood') &&
                      !vTitle.toLowerCase().includes('lobster') &&
                      !vTitle.toLowerCase().includes('ribs') &&
                      !vTitle.toLowerCase().includes('sausage');
        
        list.push({
          id: id++,
          title: vTitle,
          restaurant: RESTAURANTS[index % RESTAURANTS.length],
          rating: parseFloat(rating),
          deliveryTime: deliveryTime,
          price: price,
          discount: discount,
          veg: isVeg,
          category: cat.name,
          image: cat.image,
          description: `Enjoy our fresh and signature ${vTitle}. Crafted with authentic ingredients, perfect spices, and served fresh on delivery.`,
          ingredients: ['Premium flour', 'Fresh herbs', 'Traditional condiments', 'Chef secret spices', 'Organic olive oil'],
          nutrition: { calories: 250 + Math.floor(Math.random() * 300), protein: '8g - 15g', carbs: '30g - 50g', fats: '6g - 18g' }
        });
      });
    });

    return list;
  }

  // Set database
  FoodExpressMenu.items = generateMenu();
  FoodExpressMenu.categories = CATEGORIES;

  // Filter & Page rendering logic
  let activeFilters = {
    search: '',
    category: 'all',
    type: 'all', // all, veg, nonveg
    priceRange: 600,
    rating: 0,
    deliveryTime: 60,
    sortBy: 'relevance'
  };

  let itemsToShow = 12;

  FoodExpressMenu.initMenuPage = function () {
    const grid = document.getElementById('menu-items-grid');
    if (!grid) return;

    // Load initial filter states from URL search params
    const params = new URLSearchParams(window.location.search);
    if (params.has('search')) {
      activeFilters.search = decodeURIComponent(params.get('search'));
      const sInput = document.querySelector('.search-input');
      if (sInput) sInput.value = activeFilters.search;
    }
    if (params.has('category')) {
      activeFilters.category = decodeURIComponent(params.get('category'));
    }

    // Load Category Pill Row
    const catSlider = document.getElementById('menu-categories-pills');
    if (catSlider) {
      catSlider.innerHTML = `
        <button class="category-pill ${activeFilters.category === 'all' ? 'active' : ''}" data-category="all">
          All Foods
        </button>
        ` + CATEGORIES.map(cat => `
        <button class="category-pill ${activeFilters.category === cat.name ? 'active' : ''}" data-category="${cat.name}">
          ${cat.name}
        </button>
      `).join('');
    }

    // Apply bindings
    bindFilterControls();
    renderFilteredMenu();
  };

  function bindFilterControls() {
    // Category pills click
    const catSlider = document.getElementById('menu-categories-pills');
    if (catSlider) {
      catSlider.addEventListener('click', (e) => {
        const pill = e.target.closest('.category-pill');
        if (pill) {
          document.querySelectorAll('.category-pill').forEach(p => p.classList.remove('active'));
          pill.classList.add('active');
          activeFilters.category = pill.getAttribute('data-category');
          itemsToShow = 12; // Reset pagination
          renderFilteredMenu();
        }
      });
    }

    // Sort Dropdown
    const sortSelect = document.getElementById('sort-by-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        activeFilters.sortBy = e.target.value;
        renderFilteredMenu();
      });
    }

    // Sidebar inputs
    const priceSlider = document.getElementById('filter-price-slider');
    const priceVal = document.getElementById('filter-price-value');
    if (priceSlider && priceVal) {
      priceSlider.addEventListener('input', (e) => {
        activeFilters.priceRange = parseInt(e.target.value);
        priceVal.textContent = `₹${activeFilters.priceRange}`;
        renderFilteredMenu();
      });
    }

    const deliverySlider = document.getElementById('filter-delivery-slider');
    const deliveryVal = document.getElementById('filter-delivery-value');
    if (deliverySlider && deliveryVal) {
      deliverySlider.addEventListener('input', (e) => {
        activeFilters.deliveryTime = parseInt(e.target.value);
        deliveryVal.textContent = `${activeFilters.deliveryTime} Mins`;
        renderFilteredMenu();
      });
    }

    // Veg / Non-Veg togglers
    const vegToggle = document.getElementById('filter-veg');
    const nonvegToggle = document.getElementById('filter-nonveg');
    const allToggle = document.getElementById('filter-all');
    if (vegToggle && nonvegToggle && allToggle) {
      const handleTypeChange = (val) => {
        activeFilters.type = val;
        renderFilteredMenu();
      };
      vegToggle.addEventListener('change', () => handleTypeChange('veg'));
      nonvegToggle.addEventListener('change', () => handleTypeChange('nonveg'));
      allToggle.addEventListener('change', () => handleTypeChange('all'));
    }

    // Ratings radio buttons
    document.querySelectorAll('input[name="filter-rating"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        activeFilters.rating = parseFloat(e.target.value);
        renderFilteredMenu();
      });
    });

    // Reset button
    const resetBtn = document.getElementById('reset-filters-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        activeFilters = {
          search: '',
          category: 'all',
          type: 'all',
          priceRange: 600,
          rating: 0,
          deliveryTime: 60,
          sortBy: 'relevance'
        };
        // Reset controls
        const sInput = document.querySelector('.search-input');
        if (sInput) sInput.value = '';
        if (sortSelect) sortSelect.value = 'relevance';
        if (priceSlider) { priceSlider.value = 600; priceVal.textContent = '₹600'; }
        if (deliverySlider) { deliverySlider.value = 60; deliveryVal.textContent = '60 Mins'; }
        if (allToggle) allToggle.checked = true;
        document.querySelectorAll('input[name="filter-rating"]').forEach(r => r.checked = r.value === '0');
        document.querySelectorAll('.category-pill').forEach(p => {
          if (p.getAttribute('data-category') === 'all') p.classList.add('active');
          else p.classList.remove('active');
        });
        renderFilteredMenu();
      });
    }

    // Load More pagination trigger
    const loadMoreBtn = document.getElementById('load-more-btn');
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', () => {
        itemsToShow += 12;
        renderFilteredMenu(true);
      });
    }

    // Mobile filter overlay triggers
    const openFilterBtn = document.getElementById('mobile-filter-trigger');
    const filterSidebar = document.querySelector('.menu-filters-sidebar');
    const closeFilterBtn = document.getElementById('close-filters-sidebar');
    
    if (openFilterBtn && filterSidebar) {
      openFilterBtn.addEventListener('click', () => filterSidebar.classList.add('active'));
    }
    if (closeFilterBtn && filterSidebar) {
      closeFilterBtn.addEventListener('click', () => filterSidebar.classList.remove('active'));
    }
  }

  function renderFilteredMenu(append = false) {
    const grid = document.getElementById('menu-items-grid');
    if (!grid) return;

    let items = [...FoodExpressMenu.items];

    // 1. Search Query Filter
    if (activeFilters.search !== '') {
      const q = activeFilters.search.toLowerCase();
      items = items.filter(item => 
        item.title.toLowerCase().includes(q) || 
        item.restaurant.toLowerCase().includes(q) || 
        item.category.toLowerCase().includes(q)
      );
    }

    // 2. Category Filter
    if (activeFilters.category !== 'all') {
      items = items.filter(item => item.category === activeFilters.category);
    }

    // 3. Diet Type Filter (Veg/NonVeg)
    if (activeFilters.type === 'veg') {
      items = items.filter(item => item.veg === true);
    } else if (activeFilters.type === 'nonveg') {
      items = items.filter(item => item.veg === false);
    }

    // 4. Price range filter
    items = items.filter(item => {
      const effectivePrice = item.price * (1 - item.discount / 100);
      return effectivePrice <= activeFilters.priceRange;
    });

    // 5. Rating filter
    if (activeFilters.rating > 0) {
      items = items.filter(item => item.rating >= activeFilters.rating);
    }

    // 6. Delivery time filter
    items = items.filter(item => item.deliveryTime <= activeFilters.deliveryTime);

    // 7. Sort By Logic
    if (activeFilters.sortBy === 'price-low') {
      items.sort((a, b) => {
        const pa = a.price * (1 - a.discount / 100);
        const pb = b.price * (1 - b.discount / 100);
        return pa - pb;
      });
    } else if (activeFilters.sortBy === 'price-high') {
      items.sort((a, b) => {
        const pa = a.price * (1 - a.discount / 100);
        const pb = b.price * (1 - b.discount / 100);
        return pb - pa;
      });
    } else if (activeFilters.sortBy === 'rating') {
      items.sort((a, b) => b.rating - a.rating);
    } else if (activeFilters.sortBy === 'delivery') {
      items.sort((a, b) => a.deliveryTime - b.deliveryTime);
    }

    // Display counts
    const countDisplay = document.getElementById('menu-results-count');
    if (countDisplay) {
      countDisplay.textContent = `${items.length} dishes found`;
    }

    // Toggle no results page
    const noResults = document.getElementById('menu-no-results');
    const loadMoreBtn = document.getElementById('load-more-btn');

    if (items.length === 0) {
      grid.style.display = 'none';
      if (noResults) noResults.style.display = 'block';
      if (loadMoreBtn) loadMoreBtn.style.display = 'none';
      return;
    } else {
      grid.style.display = 'grid';
      if (noResults) noResults.style.display = 'none';
    }

    // Apply pagination
    const paginatedItems = items.slice(0, itemsToShow);
    
    if (loadMoreBtn) {
      loadMoreBtn.style.display = items.length > itemsToShow ? 'block' : 'none';
    }

    // Render Cards
    const cardsHtml = paginatedItems.map(item => createFoodCardHtml(item)).join('');
    grid.innerHTML = cardsHtml;
  }

  function createFoodCardHtml(item) {
    const discountedPrice = item.price * (1 - item.discount / 100);
    const wishlist = FoodExpress.getState('WISHLIST') || [];
    const isWishlisted = wishlist.some(i => i.id === item.id);
    
    return `
      <div class="food-card glass-card reveal active" data-id="${item.id}">
        ${item.discount > 0 ? `<div class="food-badge badge-discount">-${item.discount}%</div>` : ''}
        <button class="food-wishlist-btn ${isWishlisted ? 'active' : ''}" onclick="event.stopPropagation(); FoodExpressMenu.toggleWishlist(${item.id}, this)">
          <i class="${isWishlisted ? 'fas' : 'far'} fa-heart"></i>
        </button>
        <div class="food-image-container" onclick="FoodExpressMenu.openQuickView(${item.id})">
          <img src="${item.image}" alt="${item.title}" loading="lazy">
        </div>
        <div class="food-info">
          <div class="food-restaurant">${item.restaurant}</div>
          <div class="food-title-row">
            <h3 class="food-title">${item.title}</h3>
            <span class="veg-indicator ${item.veg ? '' : 'nonveg'}"></span>
          </div>
          <div class="food-meta">
            <span class="food-rating"><i class="fas fa-star"></i> ${item.rating}</span>
            <span><i class="far fa-clock"></i> ${item.deliveryTime} mins</span>
          </div>
          <div class="food-price-row">
            <div class="price-container">
              <span class="actual-price">${FoodExpress.formatPrice(discountedPrice)}</span>
              ${item.discount > 0 ? `<span class="original-price">${FoodExpress.formatPrice(item.price)}</span>` : ''}
            </div>
            <button class="btn btn-primary" style="padding: 8px 16px; border-radius: 20px; font-size: 13px;" onclick="event.stopPropagation(); FoodExpressMenu.addToCart(${item.id})">
              <i class="fas fa-plus"></i> Add
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // Global triggers mapped to cards
  FoodExpressMenu.addToCart = function (id) {
    const item = FoodExpressMenu.items.find(i => i.id === id);
    if (!item) return;

    let cart = FoodExpress.getState('CART') || [];
    const existing = cart.find(i => i.id === id);

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        id: item.id,
        title: item.title,
        restaurant: item.restaurant,
        price: item.price * (1 - item.discount / 100),
        image: item.image,
        veg: item.veg,
        quantity: 1
      });
    }

    FoodExpress.setState('CART', cart);
    FoodExpress.showToast(`Added ${item.title} to cart`);
  };

  FoodExpressMenu.toggleWishlist = function (id, btn) {
    const item = FoodExpressMenu.items.find(i => i.id === id);
    if (!item) return;

    let wishlist = FoodExpress.getState('WISHLIST') || [];
    const idx = wishlist.findIndex(i => i.id === id);

    if (idx > -1) {
      wishlist.splice(idx, 1);
      btn.classList.remove('active');
      btn.querySelector('i').className = 'far fa-heart';
      FoodExpress.showToast(`Removed ${item.title} from wishlist`, 'info');
    } else {
      wishlist.push(item);
      btn.classList.add('active');
      btn.querySelector('i').className = 'fas fa-heart';
      FoodExpress.showToast(`Added ${item.title} to wishlist`);
    }

    FoodExpress.setState('WISHLIST', wishlist);
  };

  // Quick view Modal launcher
  FoodExpressMenu.openQuickView = function (id) {
    const item = FoodExpressMenu.items.find(i => i.id === id);
    if (!item) return;

    let modal = document.getElementById('quick-view-modal');
    if (!modal) {
      // Create quick view modal dynamically if not present
      modal = document.createElement('div');
      modal.id = 'quick-view-modal';
      modal.className = 'modal-overlay';
      modal.innerHTML = `
        <div class="modal-container" style="max-width: 800px;">
          <button class="modal-close-btn"><i class="fas fa-times"></i></button>
          <div id="quick-view-modal-content"></div>
        </div>
      `;
      document.body.appendChild(modal);
      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.closest('.modal-close-btn')) {
          modal.classList.remove('active');
        }
      });
    }

    const dPrice = item.price * (1 - item.discount / 100);

    const content = modal.querySelector('#quick-view-modal-content');
    content.innerHTML = `
      <div style="display: grid; grid-template-columns: 1fr 1.2fr; gap: 30px; padding: 30px;" class="quick-view-grid-stacked">
        <div style="height: 320px; overflow: hidden; border-radius: 16px;">
          <img src="${item.image}" alt="${item.title}" style="width: 100%; height: 100%; object-fit: cover;">
        </div>
        <div>
          <div class="food-restaurant" style="font-size: 14px; margin-bottom: 8px;">${item.restaurant}</div>
          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
            <h2 style="font-size: 26px; font-weight: 800;">${item.title}</h2>
            <span class="veg-indicator ${item.veg ? '' : 'nonveg'}"></span>
          </div>
          <div class="food-meta" style="margin-bottom: 20px;">
            <span class="food-rating"><i class="fas fa-star"></i> ${item.rating}</span>
            <span><i class="far fa-clock"></i> ${item.deliveryTime} mins delivery</span>
          </div>
          <p style="color: var(--text-muted); margin-bottom: 20px;">${item.description}</p>
          
          <div style="margin-bottom: 20px;">
            <h4 style="font-weight: 600; margin-bottom: 8px;">Nutritional Info:</h4>
            <div style="display: flex; gap: 12px; font-size: 13px;">
              <span style="background: var(--primary-light); padding: 4px 10px; border-radius: 20px; font-weight: 500; color: var(--primary);">Calories: ${item.nutrition.calories} kcal</span>
              <span style="background: var(--secondary-light); padding: 4px 10px; border-radius: 20px; font-weight: 500; color: var(--secondary);">Protein: ${item.nutrition.protein}</span>
              <span style="background: var(--border-color); padding: 4px 10px; border-radius: 20px; font-weight: 500; color: var(--text-main);">Carbs: ${item.nutrition.carbs}</span>
            </div>
          </div>

          <div style="display: flex; align-items: center; justify-content: space-between; border-top: 1px solid var(--border-color); padding-top: 20px; margin-top: 20px;">
            <div>
              <div style="font-size: 13px; color: var(--text-muted); text-decoration: line-through; height: 16px;">
                ${item.discount > 0 ? FoodExpress.formatPrice(item.price) : ''}
              </div>
              <div style="font-size: 28px; font-weight: 800; color: var(--text-main);">${FoodExpress.formatPrice(dPrice)}</div>
            </div>
            <button class="btn btn-primary" onclick="FoodExpressMenu.addToCart(${item.id}); FoodExpress.closeModal('quick-view-modal')">
              <i class="fas fa-shopping-basket"></i> Add to Cart
            </button>
          </div>
        </div>
      </div>
    `;

    FoodExpress.openModal('quick-view-modal');
  };

  // Bootstrap menu page if active
  document.addEventListener('DOMContentLoaded', () => {
    FoodExpressMenu.initMenuPage();
  });
})();
