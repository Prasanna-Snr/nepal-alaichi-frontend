'use client';
import { useEffect, useState } from 'react';
import { adminFetch } from '../../adminFetch';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

const API    = process.env.NEXT_PUBLIC_API_URL;
const COLORS = ['#2d6a4f', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6'];

const KPI_META = [
  { key: 'total_revenue',  label: 'Total Revenue',  prefix: 'NPR ', icon: 'ti-coin' },
  { key: 'total_orders',   label: 'Total Orders',   prefix: '',     icon: 'ti-shopping-cart' },
  { key: 'total_users',    label: 'Total Users',    prefix: '',     icon: 'ti-users' },
  { key: 'total_products', label: 'Total Products', prefix: '',     icon: 'ti-box' },
];

export default function DashboardPage() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminFetch(`${API}/admin/dashboard`)
      .then((r) => r.ok ? r.json() : null)
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <main className="admin-content"><p style={{ color: 'var(--text3)' }}>Loading dashboard…</p></main>;
  if (!data)   return <main className="admin-content"><p style={{ color: 'var(--red)' }}>Failed to load dashboard.</p></main>;

  return (
    <main className="admin-content">
      <h2 style={{ marginBottom: 20, fontSize: 18 }}>Dashboard</h2>

      {/* KPI Cards */}
      <div className="dash-kpi-row">
        {KPI_META.map(({ key, label, prefix, icon }) => (
          <div key={key} className="dash-kpi-card">
            <i className={`ti ${icon} dash-kpi-icon`}></i>
            <div>
              <p className="dash-kpi-value">{prefix}{data.kpis[key].toLocaleString()}</p>
              <p className="dash-kpi-label">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="dash-grid">

        {/* Revenue Over Time — Line Chart */}
        <div className="dash-card dash-card-wide">
          <h4 className="dash-card-title">Revenue Over Time (NPR)</h4>
          {data.revenue_by_day.length === 0
            ? <p className="dash-empty">No data yet.</p>
            : <ResponsiveContainer width="100%" height={240}>
                <LineChart data={data.revenue_by_day}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => `NPR ${v.toLocaleString()}`} />
                  <Line type="monotone" dataKey="revenue" stroke="#2d6a4f" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
          }
        </div>

        {/* Top Products — Bar Chart */}
        <div className="dash-card dash-card-wide">
          <h4 className="dash-card-title">Top Products by Revenue (NPR)</h4>
          {data.top_products.length === 0
            ? <p className="dash-empty">No data yet.</p>
            : <ResponsiveContainer width="100%" height={240}>
                <BarChart data={data.top_products} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="title" tick={{ fontSize: 11 }} width={120} />
                  <Tooltip formatter={(v) => `NPR ${v.toLocaleString()}`} />
                  <Bar dataKey="revenue" fill="#2d6a4f" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
          }
        </div>

        {/* Orders by Status — Pie Chart */}
        <div className="dash-card">
          <h4 className="dash-card-title">Orders by Status</h4>
          {data.orders_by_status.every((d) => d.count === 0)
            ? <p className="dash-empty">No data yet.</p>
            : <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={data.orders_by_status} dataKey="count" nameKey="status"
                    cx="50%" cy="50%" outerRadius={80} label={({ status, percent }) =>
                      `${status} ${(percent * 100).toFixed(0)}%`}>
                    {data.orders_by_status.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
          }
        </div>

        {/* Orders by Payment — Bar Chart */}
        <div className="dash-card">
          <h4 className="dash-card-title">Orders by Payment Method</h4>
          {data.orders_by_payment.length === 0
            ? <p className="dash-empty">No data yet.</p>
            : <ResponsiveContainer width="100%" height={220}>
                <BarChart data={data.orders_by_payment}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="method" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {data.orders_by_payment.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
          }
        </div>

      </div>
    </main>
  );
}
