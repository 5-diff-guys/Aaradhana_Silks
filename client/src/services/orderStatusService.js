import API_BASE_URL from '../config/api';

class OrderStatusService {
  constructor() {
    this.statusUpdates = new Map();
    this.intervals = new Map();
  }

  // Status progression mapping
  getNextStatus(currentStatus) {
    const statusFlow = {
      'PENDING': 'CONFIRMED',
      'CONFIRMED': 'PROCESSING',
      'PROCESSING': 'SHIPPED',
      'SHIPPED': 'OUT_FOR_DELIVERY',
      'OUT_FOR_DELIVERY': 'DELIVERED'
    };
    return statusFlow[currentStatus];
  }

  // Time delays for each status (in milliseconds)
  getStatusDelay(status) {
    const delays = {
      'CONFIRMED': 3 * 60 * 1000,     // 3 minutes after PENDING
      'PROCESSING': 6 * 60 * 1000,    // 6 minutes after CONFIRMED
      'SHIPPED': 10 * 60 * 1000,      // 10 minutes after PROCESSING
      'OUT_FOR_DELIVERY': 15 * 60 * 1000, // 15 minutes after SHIPPED
      'DELIVERED': 20 * 60 * 1000     // 20 minutes after OUT_FOR_DELIVERY
    };
    return delays[status] || 0;
  }

  // Start automation for an order
  startAutomation(orderId, initialStatus = 'PENDING') {
    // ✅ CHECK: Don't start if already running
    if (this.intervals.has(orderId)) {
      return;
    }

    // Don't start automation for completed orders
    if (initialStatus === 'DELIVERED' || initialStatus === 'CANCELLED') {
      return;
    }

    // Clear any existing automation for this order
    this.stopAutomation(orderId);

    // Schedule status updates
    this.scheduleNextUpdate(orderId, initialStatus);
  }

  // Schedule the next status update
  scheduleNextUpdate(orderId, currentStatus) {
    const nextStatus = this.getNextStatus(currentStatus);

    if (!nextStatus) {
      return;
    }

    const delay = this.getStatusDelay(nextStatus);

    const timeoutId = setTimeout(() => {
      this.updateOrderStatus(orderId, nextStatus);
      this.scheduleNextUpdate(orderId, nextStatus);
    }, delay);

    // Store timeout ID to cancel later if needed
    this.intervals.set(orderId, timeoutId);
  }

  // Update order status via your backend API
  async updateOrderStatus(orderId, newStatus) {
    try {
      const token = localStorage.getItem('token');

      // ✅ Use your existing backend endpoint
      const response = await fetch(`${API_BASE_URL}/api/admin/orders/${orderId}/update-status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: newStatus
        })
      });

      if (response.ok) {
        // Fire custom event to notify tracking component
        window.dispatchEvent(new CustomEvent('orderStatusUpdated', {
          detail: { orderId, newStatus, timestamp: new Date().toISOString() }
        }));
      }

    } catch (error) {
      // Silent error handling
    }
  }

  // Stop automation for an order
  stopAutomation(orderId) {
    const timeoutId = this.intervals.get(orderId);
    if (timeoutId) {
      clearTimeout(timeoutId);
      this.intervals.delete(orderId);
    }
  }

  // Get current automation status
  getAutomationStatus(orderId) {
    return this.intervals.has(orderId);
  }

  // Manual status update (admin override)
  async manualStatusUpdate(orderId, newStatus) {
    // Stop automation
    this.stopAutomation(orderId);

    // Update status
    await this.updateOrderStatus(orderId, newStatus);

    // Restart automation from new status
    this.scheduleNextUpdate(orderId, newStatus);
  }
}

// Create singleton instance
const orderStatusService = new OrderStatusService();

export default orderStatusService;