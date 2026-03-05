import React, { useEffect, useState } from 'react';
import {
  LineChart, Line, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
  TrendingUp, ShoppingCart, Users, Package, AlertTriangle,
  RefreshCw, ArrowUp, ArrowDown, Plus, Eye, CreditCard
} from 'lucide-react';
import '../../../styles/Dashboard.css';
import ADMIN_API_BASE_URL from '../../../config/api';

const admin = JSON.parse(localStorage.getItem('admin'));

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
};

const formatCurrency = (val) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

const CHART_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

// Dummy sparkline data for charts (replace with real API data as needed)
const revenueData = [
  { day: 'Mon', revenue: 12000 },
  { day: 'Tue', revenue: 19500 },
  { day: 'Wed', revenue: 15000 },
  { day: 'Thu', revenue: 22000 },
  { day: 'Fri', revenue: 18500 },
  { day: 'Sat', revenue: 31000 },
  { day: 'Sun', revenue: 27000 },
];

const orderStatusData = [
  { name: 'Delivered', value: 45 },
  { name: 'Processing', value: 30 },
  { name: 'Pending', value: 15 },
  { name: 'Cancelled', value: 10 },
];

const Dashboard = () => {
  const [stats, setStats] = useState({ revenue: 0, products: 0, users: 0, orders: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    const headers = { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' };

    const fetchAll = async () => {
      try {
        const statsRes = await fetch(`${ADMIN_API_BASE_URL}/api/dashboard/stats`, { headers });
        if (statsRes.ok) {
          const data = await statsRes.json();
          setStats(data);
        }
      } catch { }

      try {
        const ordersRes = await fetch(`${ADMIN_API_BASE_URL}/api/orders?page=0&size=5`, { headers });
        if (ordersRes.ok) {
          const data = await ordersRes.json();
          setRecentOrders(Array.isArray(data) ? data.slice(0, 5) : []);
        }
      } catch { }

      try {
        const prodRes = await fetch(`${ADMIN_API_BASE_URL}/api/products?page=0&size=50`, { headers });
        if (prodRes.ok) {
          const data = await prodRes.json();
          const low = Array.isArray(data) ? data.filter(p => p.stock <= 15).slice(0, 5) : [];
          setLowStockProducts(low);
        }
      } catch { }

      setLoading(false);
    };

    fetchAll();
  }, []);

  const statCards = [
    {
      title: 'Total Revenue',
      value: formatCurrency(stats.revenue || 0),
      icon: <TrendingUp size={22} />,
      color: 'indigo',
      sub: 'All time earnings',
    },
    {
      title: 'Total Orders',
      value: stats.orders || 0,
      icon: <ShoppingCart size={22} />,
      color: 'emerald',
      sub: 'Lifetime orders',
    },
    {
      title: 'Total Users',
      value: stats.users || 0,
      icon: <Users size={22} />,
      color: 'violet',
      sub: 'Registered customers',
    },
    {
      title: 'Products Listed',
      value: stats.products || 0,
      icon: <Package size={22} />,
      color: 'amber',
      sub: 'Active catalogue',
    },
  ];

  const getStatusClass = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'delivered') return 'status-delivered';
    if (s === 'processing') return 'status-processing';
    if (s === 'pending') return 'status-pending-badge';
    if (s === 'cancelled') return 'status-cancelled';
    return 'status-confirmed';
  };

  return (
    <div className="dashboard-wrap">
      {/* ── Welcome Banner ── */}
      <div className="welcome-banner">
        <div className="welcome-left">
          <h1 className="welcome-greeting">
            {getGreeting()}, {admin?.name || 'Admin'} 👋
          </h1>
          <p className="welcome-sub">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="welcome-right">
          <button className="refresh-btn" onClick={() => window.location.reload()}>
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      {/* ── Stat Cards ── */}
      <div className="stat-cards-grid">
        {statCards.map((card, i) => (
          <div key={i} className={`stat-card-new stat-${card.color}`}>
            <div className="stat-card-top">
              <div className="stat-icon-wrap">{card.icon}</div>
              <span className="stat-trend-badge"><ArrowUp size={11} /> Live</span>
            </div>
            <div className="stat-value">{card.value}</div>
            <div className="stat-title">{card.title}</div>
            <div className="stat-sub">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* ── Charts Row ── */}
      <div className="charts-row">
        {/* Revenue Chart */}
        <div className="chart-card chart-lg">
          <div className="chart-header">
            <div>
              <h3 className="chart-title">Weekly Revenue Trend</h3>
              <p className="chart-sub">Revenue overview for the past 7 days</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={revenueData} margin={{ top: 5, right: 20, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false}
                tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']}
                contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,.12)', fontSize: 13 }} />
              <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2.5}
                fill="url(#revenueGrad)" dot={{ fill: '#6366f1', r: 4 }} activeDot={{ r: 6 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Order Status Pie */}
        <div className="chart-card chart-sm">
          <div className="chart-header">
            <div>
              <h3 className="chart-title">Order Status</h3>
              <p className="chart-sub">Distribution overview</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={orderStatusData} cx="50%" cy="50%" innerRadius={55} outerRadius={80}
                paddingAngle={4} dataKey="value">
                {orderStatusData.map((_, idx) => (
                  <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,.12)', fontSize: 13 }} />
              <Legend iconType="circle" iconSize={10}
                formatter={(val) => <span style={{ fontSize: 12, color: '#64748b' }}>{val}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Bottom Row ── */}
      <div className="bottom-row">
        {/* Recent Orders */}
        <div className="panel panel-lg">
          <div className="panel-header">
            <div className="panel-title-row">
              <ShoppingCart size={18} className="panel-icon" />
              <h3 className="panel-title">Recent Orders</h3>
            </div>
            <a href="/admin/orders" className="panel-link">View All →</a>
          </div>
          <div className="recent-orders-table-wrap">
            {loading ? (
              <div className="panel-empty">Loading...</div>
            ) : recentOrders.length === 0 ? (
              <div className="panel-empty">No recent orders found</div>
            ) : (
              <table className="mini-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map(order => (
                    <tr key={order.id}>
                      <td className="mini-id">#{String(order.id).slice(-6)}</td>
                      <td>{order.customerName || 'N/A'}</td>
                      <td className="mini-amount">₹{order.total || order.totalAmount || 0}</td>
                      <td>
                        <span className={`mini-badge ${getStatusClass(order.status)}`}>
                          {order.status || 'N/A'}
                        </span>
                      </td>
                      <td className="mini-date">
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN') : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="panel panel-sm">
          <div className="panel-header">
            <div className="panel-title-row">
              <AlertTriangle size={18} className="panel-icon panel-icon-warn" />
              <h3 className="panel-title">Low Stock Alert</h3>
            </div>
            <a href="/admin/products" className="panel-link">Manage →</a>
          </div>
          {loading ? (
            <div className="panel-empty">Loading...</div>
          ) : lowStockProducts.length === 0 ? (
            <div className="panel-empty stock-ok">✅ All products well stocked!</div>
          ) : (
            <div className="stock-list">
              {lowStockProducts.map(p => (
                <div key={p.id} className={`stock-item ${p.stock <= 5 ? 'stock-critical' : 'stock-low'}`}>
                  <div className="stock-info">
                    <span className="stock-name">{p.name}</span>
                    <span className="stock-category">{p.category}</span>
                  </div>
                  <div className="stock-count">
                    <span className="stock-num">{p.stock}</span>
                    <span className="stock-label">left</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Quick Actions ── */}
      <div className="quick-actions-row">
        <h3 className="quick-title">Quick Actions</h3>
        <div className="quick-actions-grid">
          <a href="/admin/products" className="quick-btn quick-indigo">
            <Plus size={20} /><span>Add Product</span>
          </a>
          <a href="/admin/orders" className="quick-btn quick-emerald">
            <Eye size={20} /><span>View Orders</span>
          </a>
          <a href="/admin/users" className="quick-btn quick-violet">
            <Users size={20} /><span>Manage Users</span>
          </a>
          <a href="/admin/payments" className="quick-btn quick-rose">
            <CreditCard size={20} /><span>Payments</span>
          </a>
          <a href="/admin/complaints" className="quick-btn quick-slate">
            <AlertTriangle size={20} /><span>Complaints</span>
          </a>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;