/*
 * FoodExpress - Cart System (cart.js)
 * Add, remove, change quantities, coupons validation, and storage sync
 */

window.FoodExpressCart = window.FoodExpressCart || {};

(function () {
  const COUPONS = {
    'WELCOME50': { type: 'percent', value: 50, max: 150, minSub: 200, desc: '50% off up to ₹150 on orders above ₹200' },
    'FOODEXPRESS': { type: 'percent', value: 20, max: 200, minSub: 300, desc: '20% off up to ₹200 on orders above ₹300' },
    'FREEFEST': { type: 'free_delivery', value: 40, minSub: 150, desc: 'Free delivery on orders above ₹150' }
  };

  // State retrieval
  function getCart() {
    return FoodExpress.getState('CART') || [];
  }

  function setCart(cart) {
    FoodExpress.setState('CART', cart);
  }

  // Calculate cart prices
  FoodExpressCart.calculateTotals = function () {
    const cart = getCart();
    
    // Subtotal
    const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    
    // Delivery Fee (Standard: ₹40, Free above ₹400)
    let deliveryFee = subtotal > 0 ? (subtotal >= 400 ? 0 : 40) : 0;
    
    // GST Tax (5% of subtotal)
    const taxes = Math.round(subtotal * 0.05);
    
    // Coupon Discount Calculation
    let couponDiscount = 0;
    let appliedCoupon = localStorage.getItem('fe_applied_coupon');
    let couponError = '';
    
    if (appliedCoupon && subtotal > 0) {
      const rule = COUPONS[appliedCoupon.toUpperCase()];
      if (rule) {
        if (subtotal < rule.minSub) {
          couponDiscount = 0;
          couponError = `Add items worth ${FoodExpress.formatPrice(rule.minSub - subtotal)} more to use this coupon`;
          localStorage.removeItem('fe_applied_coupon');
          appliedCoupon = null;
        } else {
          if (rule.type === 'percent') {
            couponDiscount = Math.min(Math.round(subtotal * (rule.value / 100)), rule.max);
          } else if (rule.type === 'free_delivery') {
            couponDiscount = deliveryFee;
            deliveryFee = 0;
          }
        }
      } else {
        localStorage.removeItem('fe_applied_coupon');
        appliedCoupon = null;
      }
    }

    const grandTotal = Math.max(0, subtotal + deliveryFee + taxes - couponDiscount);

    return {
      subtotal,
      deliveryFee,
      taxes,
      appliedCoupon,
      couponDiscount,
      couponError,
      grandTotal,
      itemCount: cart.reduce((acc, item) => acc + item.quantity, 0)
    };
  };

  // Operations
  FoodExpressCart.updateQuantity = function (id, delta) {
    let cart = getCart();
    const item = cart.find(i => i.id === id);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
      cart = cart.filter(i => i.id !== id);
      FoodExpress.showToast(`Removed ${item.title} from cart`, 'info');
    }
    
    setCart(cart);
    FoodExpressCart.renderCartPage();
  };

  FoodExpressCart.removeItem = function (id) {
    let cart = getCart();
    const item = cart.find(i => i.id === id);
    cart = cart.filter(i => i.id !== id);
    if (item) {
      FoodExpress.showToast(`Removed ${item.title} from cart`, 'info');
    }
    
    setCart(cart);
    FoodExpressCart.renderCartPage();
  };

  FoodExpressCart.applyCoupon = function (code) {
    const clean = code.trim().toUpperCase();
    const totals = FoodExpressCart.calculateTotals();
    
    if (totals.subtotal === 0) {
      return { success: false, msg: 'Your cart is empty!' };
    }

    const rule = COUPONS[clean];
    if (!rule) {
      return { success: false, msg: 'Invalid promo code!' };
    }

    if (totals.subtotal < rule.minSub) {
      return { 
        success: false, 
        msg: `Min order value for this coupon is ${FoodExpress.formatPrice(rule.minSub)}` 
      };
    }

    localStorage.setItem('fe_applied_coupon', clean);
    FoodExpressCart.renderCartPage();
    return { success: true, msg: `Coupon "${clean}" applied successfully!` };
  };

  FoodExpressCart.removeCoupon = function () {
    localStorage.removeItem('fe_applied_coupon');
    FoodExpressCart.renderCartPage();
    FoodExpress.showToast('Coupon removed', 'info');
  };

  // Render HTML on cart.html page
  FoodExpressCart.renderCartPage = function () {
    const listEl = document.getElementById('cart-items-list');
    const summaryEl = document.getElementById('cart-summary-panel');
    
    // Update navbar indicators regardless of page
    FoodExpress.updateGlobalBadges();

    if (!listEl) return; // Not on cart page

    const cart = getCart();
    const totals = FoodExpressCart.calculateTotals();

    if (cart.length === 0) {
      // Empty state
      listEl.innerHTML = `
        <div class="glass-card text-center" style="padding: 60px 20px;">
          <div style="font-size: 60px; color: var(--text-muted); margin-bottom: 24px;">
            <i class="fas fa-shopping-basket"></i>
          </div>
          <h2 style="font-size: 24px; font-weight: 700; margin-bottom: 12px;">Your Cart is Empty</h2>
          <p style="color: var(--text-muted); margin-bottom: 30px;">Add some delicious foods from our menu and fill your stomach!</p>
          <a href="menu.html" class="btn btn-primary">Browse Menu</a>
        </div>
      `;
      if (summaryEl) summaryEl.style.display = 'none';
      return;
    }

    // Render items
    if (summaryEl) summaryEl.style.display = 'block';

    listEl.innerHTML = cart.map(item => `
      <div class="glass-card" style="display: flex; align-items: center; justify-content: space-between; padding: 20px; margin-bottom: 16px; gap: 20px;" class="cart-item-row-stacked">
        <div style="display: flex; align-items: center; gap: 16px; flex: 1;">
          <div style="width: 80px; height: 80px; overflow: hidden; border-radius: 12px; flex-shrink: 0;">
            <img src="${item.image}" alt="${item.title}" style="width: 100%; height: 100%; object-fit: cover;">
          </div>
          <div>
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
              <h3 style="font-size: 18px; font-weight: 700;">${item.title}</h3>
              <span class="veg-indicator ${item.veg ? '' : 'nonveg'}"></span>
            </div>
            <div style="font-size: 13px; color: var(--text-muted);">${item.restaurant}</div>
            <div style="font-weight: 700; color: var(--primary); margin-top: 6px;">${FoodExpress.formatPrice(item.price)}</div>
          </div>
        </div>
        
        <div style="display: flex; align-items: center; gap: 24px;" class="cart-actions-wrapper">
          <div style="display: flex; align-items: center; border: 1px solid var(--border-color); border-radius: 20px; background: var(--bg-color); padding: 4px;">
            <button class="btn-icon" style="width: 32px; height: 32px; font-size: 12px;" onclick="FoodExpressCart.updateQuantity(${item.id}, -1)">
              <i class="fas fa-minus"></i>
            </button>
            <span style="font-weight: 700; width: 36px; text-align: center;">${item.quantity}</span>
            <button class="btn-icon" style="width: 32px; height: 32px; font-size: 12px;" onclick="FoodExpressCart.updateQuantity(${item.id}, 1)">
              <i class="fas fa-plus"></i>
            </button>
          </div>
          <div style="font-size: 18px; font-weight: 800; min-width: 90px; text-align: right;">
            ${FoodExpress.formatPrice(item.price * item.quantity)}
          </div>
          <button class="btn-icon" style="width: 38px; height: 38px; color: var(--nonveg); border-color: rgba(239, 68, 68, 0.2);" onclick="FoodExpressCart.removeItem(${item.id})">
            <i class="far fa-trash-alt"></i>
          </button>
        </div>
      </div>
    `).join('');

    // Render Summary
    if (summaryEl) {
      summaryEl.innerHTML = `
        <div class="glass-card" style="padding: 24px; position: sticky; top: 100px;">
          <h3 style="font-size: 20px; font-weight: 700; border-bottom: 1px solid var(--border-color); padding-bottom: 16px; margin-bottom: 20px;">
            Bill Details
          </h3>
          
          <div style="display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 15px;">
            <span style="color: var(--text-muted);">Item Subtotal (${totals.itemCount} items)</span>
            <span style="font-weight: 600;">${FoodExpress.formatPrice(totals.subtotal)}</span>
          </div>
          
          <div style="display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 15px;">
            <span style="color: var(--text-muted);">Delivery Fee</span>
            <span style="font-weight: 600; color: ${totals.deliveryFee === 0 ? 'var(--secondary)' : 'var(--text-main)'}">
              ${totals.deliveryFee === 0 ? 'FREE' : FoodExpress.formatPrice(totals.deliveryFee)}
            </span>
          </div>

          <div style="display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 15px;">
            <span style="color: var(--text-muted);">Taxes & Charges (5% GST)</span>
            <span style="font-weight: 600;">${FoodExpress.formatPrice(totals.taxes)}</span>
          </div>

          ${totals.appliedCoupon ? `
          <div style="display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 15px; color: var(--secondary); background: var(--secondary-light); padding: 8px 12px; border-radius: 8px;">
            <span>Coupon Discount (${totals.appliedCoupon})</span>
            <span style="font-weight: 700;">-${FoodExpress.formatPrice(totals.couponDiscount)}</span>
          </div>
          ` : ''}

          <div style="display: flex; justify-content: space-between; border-top: 1px solid var(--border-color); padding-top: 16px; margin-top: 16px; margin-bottom: 24px;">
            <span style="font-size: 18px; font-weight: 800;">Grand Total</span>
            <span style="font-size: 22px; font-weight: 800; color: var(--primary);">${FoodExpress.formatPrice(totals.grandTotal)}</span>
          </div>

          <!-- Promo Code Input -->
          <div style="border-top: 1px dashed var(--border-color); padding-top: 20px; margin-bottom: 24px;">
            <label style="display: block; font-weight: 600; font-size: 13px; margin-bottom: 8px;">Apply Coupon</label>
            ${totals.appliedCoupon ? `
              <div style="display: flex; justify-content: space-between; align-items: center; border: 1px solid var(--secondary); background: var(--secondary-light); border-radius: 8px; padding: 10px 16px;">
                <div>
                  <span style="font-weight: 700; color: var(--secondary); font-size: 14px;">${totals.appliedCoupon}</span>
                  <p style="font-size: 11px; color: var(--text-muted);">Coupon active</p>
                </div>
                <button class="btn" style="padding: 4px 12px; font-size: 12px; background: transparent; color: var(--nonveg); border: 1px solid rgba(239, 68, 68, 0.2);" onclick="FoodExpressCart.removeCoupon()">Remove</button>
              </div>
            ` : `
              <div style="display: flex; gap: 8px;">
                <input type="text" id="coupon-code-input" class="form-control" style="padding: 10px 16px; border-radius: 30px; font-size: 14px;" placeholder="e.g. WELCOME50">
                <button class="btn btn-secondary" style="padding: 10px 20px; border-radius: 30px; font-size: 13px;" onclick="const code = document.getElementById('coupon-code-input').value; if(code){ const res = FoodExpressCart.applyCoupon(code); FoodExpress.showToast(res.msg, res.success ? 'success' : 'error'); }">Apply</button>
              </div>
              <p style="font-size: 11px; color: var(--text-muted); margin-top: 6px; margin-left: 6px;">
                Try <span style="font-weight: 600; color: var(--primary)">WELCOME50</span> or <span style="font-weight: 600; color: var(--primary)">FREEFEST</span>
              </p>
            `}
          </div>

          <a href="checkout.html" class="btn btn-primary" style="width: 100%; border-radius: 30px; padding: 14px 0; font-size: 16px; display: block; text-align: center;">
            Proceed to Checkout <i class="fas fa-arrow-right" style="margin-left: 6px;"></i>
          </a>
        </div>
      `;
    }
  };

  // Bootstrap cart page if active
  document.addEventListener('DOMContentLoaded', () => {
    FoodExpressCart.renderCartPage();
  });
})();
