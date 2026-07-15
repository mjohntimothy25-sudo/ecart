/*
 * FoodExpress - Checkout Manager (checkout.js)
 * Form validation, address rendering, payment method toggle, and order placement
 */

window.FoodExpressCheckout = window.FoodExpressCheckout || {};

(function () {
  
  // Render checkout elements
  FoodExpressCheckout.initCheckoutPage = function () {
    const summaryList = document.getElementById('checkout-items-summary');
    const billingPanel = document.getElementById('checkout-billing-details');
    const addressDropdown = document.getElementById('checkout-address-select');

    if (!summaryList) return; // Not on checkout page

    const cart = FoodExpress.getState('CART') || [];
    if (cart.length === 0) {
      window.location.href = 'cart.html';
      return;
    }

    const totals = FoodExpressCart.calculateTotals();

    // 1. Render items summary list
    summaryList.innerHTML = cart.map(item => `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; font-size: 14px;">
        <span style="color: var(--text-muted);">${item.title} <span style="font-weight: 700; color: var(--text-main);">x ${item.quantity}</span></span>
        <span style="font-weight: 600;">${FoodExpress.formatPrice(item.price * item.quantity)}</span>
      </div>
    `).join('');

    // 2. Render price breakdown calculations
    if (billingPanel) {
      billingPanel.innerHTML = `
        <div style="display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 14px;">
          <span style="color: var(--text-muted);">Cart Subtotal</span>
          <span>${FoodExpress.formatPrice(totals.subtotal)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 14px;">
          <span style="color: var(--text-muted);">Delivery Charge</span>
          <span>${totals.deliveryFee === 0 ? 'FREE' : FoodExpress.formatPrice(totals.deliveryFee)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 14px;">
          <span style="color: var(--text-muted);">Taxes (GST 5%)</span>
          <span>${FoodExpress.formatPrice(totals.taxes)}</span>
        </div>
        ${totals.appliedCoupon ? `
        <div style="display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 14px; color: var(--secondary);">
          <span>Discount (${totals.appliedCoupon})</span>
          <span>-${FoodExpress.formatPrice(totals.couponDiscount)}</span>
        </div>
        ` : ''}
        <div style="display: flex; justify-content: space-between; border-top: 1px solid var(--border-color); padding-top: 14px; margin-top: 14px; font-weight: 800; font-size: 18px;">
          <span>To Pay</span>
          <span style="color: var(--primary);">${FoodExpress.formatPrice(totals.grandTotal)}</span>
        </div>
      `;
    }

    // 3. Load Saved Addresses into select dropdown
    if (addressDropdown) {
      const addresses = FoodExpress.getState('ADDRESSES') || [];
      addressDropdown.innerHTML = addresses.map(addr => `
        <option value="${addr.id}">${addr.name} - ${addr.address.slice(0, 40)}...</option>
      `).join('') + `<option value="new">+ Add New Address</option>`;

      // Listen to select change
      addressDropdown.addEventListener('change', (e) => {
        const val = e.target.value;
        const nameInput = document.getElementById('checkout-name');
        const phoneInput = document.getElementById('checkout-phone');
        const addrInput = document.getElementById('checkout-address-text');
        
        if (val === 'new') {
          if (nameInput) nameInput.value = '';
          if (phoneInput) phoneInput.value = '';
          if (addrInput) addrInput.value = '';
        } else {
          const selected = addresses.find(a => a.id == val);
          if (selected) {
            const user = FoodExpress.getState('USER');
            if (nameInput) nameInput.value = user ? user.name : 'Customer';
            if (phoneInput) phoneInput.value = selected.phone;
            if (addrInput) addrInput.value = selected.address;
          }
        }
      });
      // Trigger initial loading
      addressDropdown.dispatchEvent(new Event('change'));
    }

    // 4. Bind Payment Tabs Toggles
    const paymentMethods = document.querySelectorAll('.payment-method-option');
    paymentMethods.forEach(method => {
      method.addEventListener('click', () => {
        paymentMethods.forEach(m => m.classList.remove('active'));
        method.classList.add('active');
        
        // Hide/Show secondary details
        const methodVal = method.getAttribute('data-method');
        document.querySelectorAll('.payment-details-form').forEach(form => {
          form.style.display = 'none';
        });
        const activeForm = document.getElementById(`payment-${methodVal}-form`);
        if (activeForm) activeForm.style.display = 'block';
      });
    });

    // 5. Place order form submission
    const checkoutForm = document.getElementById('checkout-form');
    if (checkoutForm) {
      checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        processOrderPlacement();
      });
    }
  };

  function processOrderPlacement() {
    const name = document.getElementById('checkout-name').value.trim();
    const phone = document.getElementById('checkout-phone').value.trim();
    const address = document.getElementById('checkout-address-text').value.trim();
    const paymentOption = document.querySelector('.payment-method-option.active');
    const paymentMethod = paymentOption ? paymentOption.getAttribute('data-method') : 'cod';

    // Simple validation
    if (!name || !phone || !address) {
      FoodExpress.showToast('Please fill in all delivery details!', 'error');
      return;
    }

    if (phone.length < 10) {
      FoodExpress.showToast('Please enter a valid phone number!', 'error');
      return;
    }

    // Capture payment values if card
    if (paymentMethod === 'card') {
      const cardNum = document.getElementById('card-number').value.trim();
      const cardExpiry = document.getElementById('card-expiry').value.trim();
      const cardCvv = document.getElementById('card-cvv').value.trim();
      if (!cardNum || !cardExpiry || !cardCvv) {
        FoodExpress.showToast('Please fill in card payment details!', 'error');
        return;
      }
    } else if (paymentMethod === 'upi') {
      const upiId = document.getElementById('upi-id').value.trim();
      if (!upiId) {
        FoodExpress.showToast('Please enter your UPI ID!', 'error');
        return;
      }
    }

    const cart = FoodExpress.getState('CART') || [];
    const totals = FoodExpressCart.calculateTotals();
    const orderId = 'FE-ORD-' + Math.floor(100000 + Math.random() * 900000);

    const newOrder = {
      orderId: orderId,
      date: new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }),
      time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      items: cart,
      subtotal: totals.subtotal,
      deliveryFee: totals.deliveryFee,
      taxes: totals.taxes,
      discount: totals.couponDiscount,
      total: totals.grandTotal,
      coupon: totals.appliedCoupon,
      status: 'Placed', // Placed -> Cooking -> Out for Delivery -> Delivered
      deliveryDetails: { name, phone, address },
      paymentMethod: paymentMethod.toUpperCase(),
      paymentStatus: paymentMethod === 'cod' ? 'PENDING' : 'PAID'
    };

    // Save order
    let orders = FoodExpress.getState('ORDERS') || [];
    orders.unshift(newOrder);
    FoodExpress.setState('ORDERS', orders);

    // Save address if marked new
    const selectAddr = document.getElementById('checkout-address-select');
    if (selectAddr && selectAddr.value === 'new') {
      let savedAddrs = FoodExpress.getState('ADDRESSES') || [];
      savedAddrs.push({
        id: Date.now(),
        name: 'Saved Address',
        address: address,
        phone: phone
      });
      FoodExpress.setState('ADDRESSES', savedAddrs);
    }

    // Clear cart and coupons
    FoodExpress.setState('CART', []);
    localStorage.removeItem('fe_applied_coupon');

    // Trigger Success Overlay
    showOrderSuccessOverlay(orderId);
  }

  function showOrderSuccessOverlay(orderId) {
    let overlay = document.getElementById('order-success-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'order-success-overlay';
      overlay.className = 'modal-overlay';
      overlay.style.background = 'rgba(11, 15, 25, 0.95)';
      overlay.style.zIndex = '3000';
      overlay.innerHTML = `
        <div class="modal-container text-center" style="max-width: 450px; padding: 40px 24px;">
          <div class="success-checkmark">
            <div class="check-icon"></div>
          </div>
          <h2 style="font-size: 28px; font-weight: 800; margin-bottom: 12px;">Order Placed!</h2>
          <p style="color: var(--text-muted); margin-bottom: 8px;">Thank you for ordering with FoodExpress.</p>
          <p style="font-weight: 700; color: var(--primary); margin-bottom: 24px;">Order ID: ${orderId}</p>
          <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 30px;">Redirecting you to track your live order status...</p>
          <button class="btn btn-primary" onclick="window.location.href='orders.html'" style="width: 100%;">Track My Order</button>
        </div>
      `;
      document.body.appendChild(overlay);
    }

    overlay.classList.add('active');

    // Auto redirect to orders.html after 5s
    setTimeout(() => {
      window.location.href = 'orders.html';
    }, 4500);
  }

  document.addEventListener('DOMContentLoaded', () => {
    FoodExpressCheckout.initCheckoutPage();
  });
})();
