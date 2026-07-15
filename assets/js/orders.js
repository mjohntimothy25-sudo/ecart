/*
 * FoodExpress - Orders History & Real-Time Tracking Tracker (orders.js)
 * Live status progression simulation, historical bills, and printable receipt modals
 */

window.FoodExpressOrders = window.FoodExpressOrders || {};

(function () {
  
  // Simulation intervals to advance order status
  // Placed -> Cooking -> Out for Delivery -> Delivered
  function simulateOrderProgression() {
    const orders = FoodExpress.getState('ORDERS') || [];
    let updated = false;

    orders.forEach(order => {
      if (order.status !== 'Delivered') {
        const timeDiff = Date.now() - new Date(`${order.date} ${order.time}`).getTime();
        // Simulating: cooking after 30s, out for delivery after 1 min, delivered after 2 mins
        if (timeDiff > 120000) {
          order.status = 'Delivered';
          order.paymentStatus = 'PAID';
          updated = true;
        } else if (timeDiff > 60000 && order.status !== 'Out for Delivery') {
          order.status = 'Out for Delivery';
          updated = true;
        } else if (timeDiff > 30000 && order.status !== 'Cooking') {
          order.status = 'Cooking';
          updated = true;
        }
      }
    });

    if (updated) {
      FoodExpress.setState('ORDERS', orders);
      FoodExpressOrders.renderOrdersPage();
    }
  }

  // Setup ticking loop
  setInterval(simulateOrderProgression, 10000);

  FoodExpressOrders.renderOrdersPage = function () {
    const activeContainer = document.getElementById('active-orders-container');
    const pastContainer = document.getElementById('past-orders-container');
    
    if (!activeContainer && !pastContainer) return; // Not on orders page

    const orders = FoodExpress.getState('ORDERS') || [];
    const activeOrders = orders.filter(o => o.status !== 'Delivered');
    const pastOrders = orders.filter(o => o.status === 'Delivered');

    // 1. Render Active Orders (Live Status Tracking)
    if (activeContainer) {
      if (activeOrders.length === 0) {
        activeContainer.innerHTML = `
          <div class="glass-card text-center" style="padding: 40px 20px;">
            <p style="color: var(--text-muted);">No active orders at the moment.</p>
            <a href="menu.html" class="btn btn-primary" style="margin-top: 16px; padding: 8px 20px; font-size: 14px;">Order Delicious Food</a>
          </div>
        `;
      } else {
        activeContainer.innerHTML = activeOrders.map(order => createActiveOrderCard(order)).join('');
      }
    }

    // 2. Render Past Orders (Historical)
    if (pastContainer) {
      if (pastOrders.length === 0) {
        pastContainer.innerHTML = `
          <div class="glass-card text-center" style="padding: 40px 20px;">
            <p style="color: var(--text-muted);">You have no order history yet.</p>
          </div>
        `;
      } else {
        pastContainer.innerHTML = pastOrders.map(order => createPastOrderCard(order)).join('');
      }
    }
  };

  function createActiveOrderCard(order) {
    const stages = ['Placed', 'Cooking', 'Out for Delivery'];
    const currentStageIndex = stages.indexOf(order.status);
    
    return `
      <div class="glass-card" style="padding: 24px; margin-bottom: 24px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 16px; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
          <div>
            <span style="font-weight: 800; font-size: 18px; color: var(--primary);">${order.orderId}</span>
            <p style="font-size: 12px; color: var(--text-muted);">${order.date} | ${order.time}</p>
          </div>
          <span style="background: var(--primary-light); color: var(--primary); font-weight: 700; font-size: 13px; padding: 6px 14px; border-radius: 20px;">
            <i class="fas fa-motorcycle"></i> ${order.status}
          </span>
        </div>

        <!-- Progress bar/timeline -->
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; position: relative;" class="order-timeline-row">
          <div style="position: absolute; top: 18px; left: 10%; right: 10%; height: 4px; background: var(--border-color); z-index: 1;">
            <div style="height: 100%; width: ${currentStageIndex === 1 ? '50%' : currentStageIndex === 2 ? '100%' : '0%'}; background: var(--primary); transition: var(--transition);"></div>
          </div>

          <div style="text-align: center; width: 33.3%; z-index: 2; display: flex; flex-direction: column; align-items: center;">
            <div style="width: 40px; height: 40px; border-radius: 50%; background: ${currentStageIndex >= 0 ? 'var(--primary)' : 'var(--border-color)'}; color: white; display: flex; align-items: center; justify-content: center;">
              <i class="fas fa-clipboard-list"></i>
            </div>
            <span style="font-size: 13px; font-weight: 600; margin-top: 8px;">Order Placed</span>
          </div>

          <div style="text-align: center; width: 33.3%; z-index: 2; display: flex; flex-direction: column; align-items: center;">
            <div style="width: 40px; height: 40px; border-radius: 50%; background: ${currentStageIndex >= 1 ? 'var(--primary)' : 'var(--border-color)'}; color: ${currentStageIndex >= 1 ? 'white' : 'var(--text-muted)'}; display: flex; align-items: center; justify-content: center;">
              <i class="fas fa-fire-burner"></i>
            </div>
            <span style="font-size: 13px; font-weight: 600; margin-top: 8px;">Kitchen Cooking</span>
          </div>

          <div style="text-align: center; width: 33.3%; z-index: 2; display: flex; flex-direction: column; align-items: center;">
            <div style="width: 40px; height: 40px; border-radius: 50%; background: ${currentStageIndex >= 2 ? 'var(--primary)' : 'var(--border-color)'}; color: ${currentStageIndex >= 2 ? 'white' : 'var(--text-muted)'}; display: flex; align-items: center; justify-content: center;">
              <i class="fas fa-motorcycle"></i>
            </div>
            <span style="font-size: 13px; font-weight: 600; margin-top: 8px;">On the Way</span>
          </div>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; border-top: 1px dashed var(--border-color); padding-top: 20px;">
          <div>
            <span style="font-size: 13px; color: var(--text-muted);">Items Ordered:</span>
            <p style="font-weight: 600; font-size: 14px;">${order.items.map(i => `${i.title} (x${i.quantity})`).join(', ')}</p>
          </div>
          <div style="display: flex; gap: 12px;">
            <button class="btn btn-secondary" style="padding: 8px 16px; font-size: 13px; border-radius: 20px;" onclick="FoodExpressOrders.openReceiptModal('${order.orderId}')">
              <i class="fas fa-file-invoice"></i> View Invoice
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function createPastOrderCard(order) {
    return `
      <div class="glass-card" style="padding: 20px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px;" class="past-order-row-stacked">
        <div>
          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 6px;">
            <span style="font-weight: 800; font-size: 16px;">${order.orderId}</span>
            <span style="background: var(--secondary-light); color: var(--secondary); font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 12px;">
              <i class="fas fa-check"></i> Delivered
            </span>
          </div>
          <p style="font-size: 13px; color: var(--text-muted);">${order.date} | ${order.time}</p>
          <p style="font-size: 14px; margin-top: 8px; font-weight: 500;">${order.items.map(i => `${i.title} (x${i.quantity})`).join(', ')}</p>
        </div>
        
        <div style="display: flex; align-items: center; gap: 24px;" class="past-order-actions-wrapper">
          <div style="text-align: right;">
            <div style="font-size: 12px; color: var(--text-muted);">Paid Amount</div>
            <div style="font-size: 18px; font-weight: 800; color: var(--primary);">${FoodExpress.formatPrice(order.total)}</div>
          </div>
          <button class="btn btn-secondary" style="padding: 8px 16px; font-size: 13px; border-radius: 20px;" onclick="FoodExpressOrders.openReceiptModal('${order.orderId}')">
            <i class="fas fa-file-invoice"></i> Invoice
          </button>
        </div>
      </div>
    `;
  }

  FoodExpressOrders.openReceiptModal = function (orderId) {
    const orders = FoodExpress.getState('ORDERS') || [];
    const order = orders.find(o => o.orderId === orderId);
    if (!order) return;

    let modal = document.getElementById('receipt-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'receipt-modal';
      modal.className = 'modal-overlay';
      modal.innerHTML = `
        <div class="modal-container" style="max-width: 500px;">
          <button class="modal-close-btn"><i class="fas fa-times"></i></button>
          <div id="receipt-modal-content" style="padding: 30px;"></div>
        </div>
      `;
      document.body.appendChild(modal);
      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.closest('.modal-close-btn')) {
          modal.classList.remove('active');
        }
      });
    }

    const itemsHtml = order.items.map(item => `
      <div style="display: flex; justify-content: space-between; font-size: 14px; margin-bottom: 8px;">
        <span>${item.title} x ${item.quantity}</span>
        <span>${FoodExpress.formatPrice(item.price * item.quantity)}</span>
      </div>
    `).join('');

    const content = modal.querySelector('#receipt-modal-content');
    content.innerHTML = `
      <div id="invoice-print-area">
        <div style="text-align: center; margin-bottom: 24px; border-bottom: 2px dashed var(--border-color); padding-bottom: 20px;">
          <h2 style="font-size: 24px; font-weight: 800; color: var(--primary);"><i class="fas fa-rocket"></i> FoodExpress</h2>
          <p style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">Bangalore Office, India</p>
          <h3 style="font-size: 16px; font-weight: 700; margin-top: 16px;">Tax Invoice / Receipt</h3>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; font-size: 12px; margin-bottom: 24px;">
          <div>
            <span style="color: var(--text-muted); display: block;">INVOICE TO:</span>
            <span style="font-weight: 700;">${order.deliveryDetails.name}</span>
            <p style="color: var(--text-muted); font-size: 11px;">${order.deliveryDetails.address}</p>
            <p style="color: var(--text-muted);">Phone: ${order.deliveryDetails.phone}</p>
          </div>
          <div style="text-align: right;">
            <p><strong>Order ID:</strong> ${order.orderId}</p>
            <p><strong>Date:</strong> ${order.date}</p>
            <p><strong>Time:</strong> ${order.time}</p>
            <p><strong>Payment Mode:</strong> ${order.paymentMethod}</p>
            <p><strong>Status:</strong> <span style="color: var(--secondary); font-weight: 700;">${order.paymentStatus}</span></p>
          </div>
        </div>

        <div style="border-top: 1px solid var(--border-color); border-bottom: 1px solid var(--border-color); padding: 12px 0; margin-bottom: 20px;">
          <div style="display: flex; justify-content: space-between; font-weight: 700; font-size: 12px; text-transform: uppercase; color: var(--text-muted); margin-bottom: 8px;">
            <span>Items Description</span>
            <span>Total</span>
          </div>
          ${itemsHtml}
        </div>

        <div style="border-bottom: 1px solid var(--border-color); padding-bottom: 12px; margin-bottom: 20px;">
          <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px;">
            <span style="color: var(--text-muted);">Subtotal</span>
            <span>${FoodExpress.formatPrice(order.subtotal)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px;">
            <span style="color: var(--text-muted);">Delivery Fee</span>
            <span>${order.deliveryFee === 0 ? 'FREE' : FoodExpress.formatPrice(order.deliveryFee)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px;">
            <span style="color: var(--text-muted);">GST (5%)</span>
            <span>${FoodExpress.formatPrice(order.taxes)}</span>
          </div>
          ${order.discount > 0 ? `
          <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px; color: var(--secondary);">
            <span>Coupon savings</span>
            <span>-${FoodExpress.formatPrice(order.discount)}</span>
          </div>
          ` : ''}
          <div style="display: flex; justify-content: space-between; font-weight: 800; font-size: 18px; color: var(--primary); margin-top: 12px; border-top: 1px dashed var(--border-color); padding-top: 10px;">
            <span>Grand Total</span>
            <span>${FoodExpress.formatPrice(order.total)}</span>
          </div>
        </div>

        <div style="text-align: center; font-size: 11px; color: var(--text-muted); margin-top: 20px;" class="no-print">
          <p>Thank you for ordering with FoodExpress! We hope you enjoyed your meal.</p>
          <button class="btn btn-secondary" style="padding: 6px 14px; font-size: 12px; margin-top: 16px; border-radius: 20px;" onclick="window.print()">
            <i class="fas fa-print"></i> Print / Download Invoice
          </button>
        </div>
      </div>
    `;

    FoodExpress.openModal('receipt-modal');
  };

  // Run on load
  document.addEventListener('DOMContentLoaded', () => {
    FoodExpressOrders.renderOrdersPage();
  });
})();
