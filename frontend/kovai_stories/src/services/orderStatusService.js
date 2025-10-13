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
      console.log(`⚠️ Automation already running for order ${orderId}`);
      return;
    }
    
    console.log(`🚀 Starting automation for order ${orderId} from status: ${initialStatus}`);
    
    // Don't start automation for completed orders
    if (initialStatus === 'DELIVERED' || initialStatus === 'CANCELLED') {
      console.log(`✅ Order ${orderId} is complete, no automation needed`);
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
      console.log(`✅ Order ${orderId} automation complete - DELIVERED`);
      return;
    }

    const delay = this.getStatusDelay(nextStatus);
    
    console.log(`⏰ Scheduling ${nextStatus} for order ${orderId} in ${delay/1000} seconds`);
    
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
      console.log(`📦 Updating order ${orderId} to ${newStatus}`);
      
      const token = localStorage.getItem('token');
      
      // ✅ Use your existing backend endpoint
      const response = await fetch(`http://localhost:8089/api/admin/orders/${orderId}/update-status`, {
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
        console.log(`✅ Order ${orderId} updated to ${newStatus}`);
        
        // Fire custom event to notify tracking component
        window.dispatchEvent(new CustomEvent('orderStatusUpdated', {
          detail: { orderId, newStatus, timestamp: new Date().toISOString() }
        }));
      } else {
        console.error(`❌ Failed to update order ${orderId}:`, response.statusText);
      }
      
    } catch (error) {
      console.error(`❌ Failed to update order ${orderId}:`, error);
    }
  }

  // Stop automation for an order
  stopAutomation(orderId) {
    const timeoutId = this.intervals.get(orderId);
    if (timeoutId) {
      clearTimeout(timeoutId);
      this.intervals.delete(orderId);
      console.log(`🛑 Stopped automation for order ${orderId}`);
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