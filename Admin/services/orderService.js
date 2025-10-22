const API_BASE_URL = 'http://localhost:8089/api';

export const orderService = {
  // Get all orders for admin
  async getAllOrders() {
    const response = await fetch(`${API_BASE_URL}/admin/orders`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch orders');
    }
    
    return response.json();
  },

  // Get order by ID
  async getOrderById(orderId) {
    const response = await fetch(`${API_BASE_URL}/admin/orders/${orderId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch order details');
    }
    
    return response.json();
  },

  // Update order status
  async updateOrderStatus(orderId, status) {
    const response = await fetch(`${API_BASE_URL}/admin/orders/${orderId}/status`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status })
    });
    
    if (!response.ok) {
      throw new Error('Failed to update order status');
    }
    
    return response.json();
  },

  // Update payment status
  async updatePaymentStatus(orderId, paymentStatus, remarks = '') {
    const response = await fetch(`${API_BASE_URL}/admin/orders/${orderId}/update-payment-status`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        paymentStatus: paymentStatus,
        remarks: remarks
      })
    });
    
    if (!response.ok) {
      throw new Error('Failed to update payment status');
    }
    
    return response.json();
  },

  // Get orders by status
  async getOrdersByStatus(status) {
    const response = await fetch(`${API_BASE_URL}/admin/orders?status=${status}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch orders by status');
    }
    
    return response.json();
  },

  // Get orders by payment method
  async getOrdersByPaymentMethod(paymentMethod) {
    const response = await fetch(`${API_BASE_URL}/admin/orders?paymentMethod=${paymentMethod}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch orders by payment method');
    }
    
    return response.json();
  },

  // Get order statistics/summary
  async getOrderSummary() {
    const response = await fetch(`${API_BASE_URL}/admin/orders/summary`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch order summary');
    }
    
    return response.json();
  },

  // Get payment summary
  async getPaymentSummary() {
    const response = await fetch(`${API_BASE_URL}/admin/payments/summary`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch payment summary');
    }
    
    return response.json();
  },

  // Cancel order
  async cancelOrder(orderId, reason = '') {
    const response = await fetch(`${API_BASE_URL}/admin/orders/${orderId}/cancel`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ reason })
    });
    
    if (!response.ok) {
      throw new Error('Failed to cancel order');
    }
    
    return response.json();
  },

  // Get orders with pagination
  async getOrdersWithPagination(page = 0, size = 10, sortBy = 'createdAt', sortDir = 'desc') {
    const response = await fetch(`${API_BASE_URL}/admin/orders/paginated?page=${page}&size=${size}&sortBy=${sortBy}&sortDir=${sortDir}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch orders');
    }
    
    return response.json();
  },

  // Search orders
  async searchOrders(searchTerm) {
    const response = await fetch(`${API_BASE_URL}/admin/orders/search?q=${encodeURIComponent(searchTerm)}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to search orders');
    }
    
    return response.json();
  },

  // Get orders by date range
  async getOrdersByDateRange(startDate, endDate) {
    const response = await fetch(`${API_BASE_URL}/admin/orders/date-range?startDate=${startDate}&endDate=${endDate}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch orders by date range');
    }
    
    return response.json();
  },

  // Get revenue analytics
  async getRevenueAnalytics(period = 'monthly') {
    const response = await fetch(`${API_BASE_URL}/admin/analytics/revenue?period=${period}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch revenue analytics');
    }
    
    return response.json();
  },

  // Export orders to CSV
  async exportOrders(format = 'csv', filters = {}) {
    const queryParams = new URLSearchParams();
    queryParams.append('format', format);
    
    Object.keys(filters).forEach(key => {
      if (filters[key]) {
        queryParams.append(key, filters[key]);
      }
    });

    const response = await fetch(`${API_BASE_URL}/admin/orders/export?${queryParams.toString()}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to export orders');
    }
    
    return response.blob();
  },

  // Add order notes/remarks
  async addOrderNote(orderId, note) {
    const response = await fetch(`${API_BASE_URL}/admin/orders/${orderId}/notes`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ note })
    });
    
    if (!response.ok) {
      throw new Error('Failed to add order note');
    }
    
    return response.json();
  },

  // Get order notes
  async getOrderNotes(orderId) {
    const response = await fetch(`${API_BASE_URL}/admin/orders/${orderId}/notes`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch order notes');
    }
    
    return response.json();
  },

  // Bulk update order status
  async bulkUpdateOrderStatus(orderIds, status) {
    const response = await fetch(`${API_BASE_URL}/admin/orders/bulk-update-status`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        orderIds,
        status
      })
    });
    
    if (!response.ok) {
      throw new Error('Failed to bulk update order status');
    }
    
    return response.json();
  }
};