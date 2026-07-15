/*
 * FoodExpress - Wishlist System (wishlist.js)
 * Save foods, remove foods, move items to cart
 */

window.FoodExpressWishlist = window.FoodExpressWishlist || {};

(function () {
  function getWishlist() {
    return FoodExpress.getState('WISHLIST') || [];
  }

  function setWishlist(list) {
    FoodExpress.setState('WISHLIST', list);
  }

  FoodExpressWishlist.removeItem = function (id) {
    let wishlist = getWishlist();
    const item = wishlist.find(i => i.id === id);
    wishlist = wishlist.filter(i => i.id !== id);
    setWishlist(wishlist);
    
    if (item) {
      FoodExpress.showToast(`Removed ${item.title} from wishlist`, 'info');
    }
    
    FoodExpressWishlist.renderWishlistPage();
  };

  FoodExpressWishlist.moveToCart = function (id) {
    let wishlist = getWishlist();
    const item = wishlist.find(i => i.id === id);
    if (!item) return;

    // Add to cart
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

    // Remove from wishlist
    wishlist = wishlist.filter(i => i.id !== id);
    setWishlist(wishlist);

    FoodExpress.showToast(`Moved ${item.title} to cart`);
    FoodExpressWishlist.renderWishlistPage();
  };

  FoodExpressWishlist.renderWishlistPage = function () {
    const gridEl = document.getElementById('wishlist-items-grid');
    
    // Sync header icon counts
    FoodExpress.updateGlobalBadges();

    if (!gridEl) return; // Not on wishlist page

    const wishlist = getWishlist();

    if (wishlist.length === 0) {
      gridEl.className = ''; // remove grid template spacing
      gridEl.innerHTML = `
        <div class="glass-card text-center" style="padding: 60px 20px; grid-column: 1 / -1;">
          <div style="font-size: 60px; color: var(--text-muted); margin-bottom: 24px;">
            <i class="far fa-heart"></i>
          </div>
          <h2 style="font-size: 24px; font-weight: 700; margin-bottom: 12px;">Your Wishlist is Empty</h2>
          <p style="color: var(--text-muted); margin-bottom: 30px;">Save your favorite meals here to order them later!</p>
          <a href="menu.html" class="btn btn-primary">Discover Foods</a>
        </div>
      `;
      return;
    }

    gridEl.className = 'food-grid';
    gridEl.innerHTML = wishlist.map(item => {
      const discountedPrice = item.price * (1 - item.discount / 100);
      return `
        <div class="food-card glass-card reveal active" data-id="${item.id}">
          ${item.discount > 0 ? `<div class="food-badge badge-discount">-${item.discount}%</div>` : ''}
          <button class="food-wishlist-btn active" onclick="FoodExpressWishlist.removeItem(${item.id})">
            <i class="fas fa-heart"></i>
          </button>
          <div class="food-image-container">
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
              <button class="btn btn-primary" style="padding: 8px 16px; border-radius: 20px; font-size: 13px;" onclick="FoodExpressWishlist.moveToCart(${item.id})">
                Move to Cart
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  };

  document.addEventListener('DOMContentLoaded', () => {
    FoodExpressWishlist.renderWishlistPage();
  });
})();
