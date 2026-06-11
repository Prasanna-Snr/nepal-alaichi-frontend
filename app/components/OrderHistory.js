'use client';
import { useEffect, useState } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL;

const STATUS_COLOR = {
  pending:   '#f59e0b',
  completed: '#22c55e',
  cancelled: '#ef4444',
};

export default function OrderHistory({ user, onClose }) {
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(null);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    fetch(`${API}/orders/user/${user.user_id}`)
      .then((r) => r.ok ? r.json() : [])
      .then(setOrders)
      .catch(() => {})
      .finally(() => setLoading(false));
    return () => { document.body.style.overflow = ''; };
  }, [user.user_id]);

  async function cancelOrder(id) {
    if (!confirm('Cancel this order?')) return;
    setCancelling(id);
    const res = await fetch(`${API}/orders/${id}/cancel`, { method: 'PATCH' });
    if (res.ok) {
      setOrders((prev) => prev.map((o) => o.id === id ? { ...o, status: 'cancelled' } : o));
    }
    setCancelling(null);
  }

  return (
    <div className="cart-overlay" onClick={onClose}>
      <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>

        <div className="cart-drawer-head">
          <h3>My Orders</h3>
          <button className="cart-close" onClick={onClose}>✕</button>
        </div>

        {loading ? (
          <p className="cart-empty">Loading…</p>
        ) : orders.length === 0 ? (
          <p className="cart-empty">No orders yet.</p>
        ) : (
          <div className="cart-items" style={{ padding: '12px 16px' }}>
            {orders.map((order) => (
              <div key={order.id} className="oh-order">
                <div className="oh-order-head">
                  <span className="oh-order-id">Order #{order.id}</span>
                  <span style={{
                    fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 12,
                    background: (STATUS_COLOR[order.status] ?? '#888') + '20',
                    color: STATUS_COLOR[order.status] ?? '#888',
                    textTransform: 'capitalize',
                  }}>
                    {order.status}
                  </span>
                </div>

                <p className="oh-meta">{new Date(order.created_at).toLocaleDateString()} · {order.payment_method} · NPR {order.total_price.toLocaleString()}</p>

                <div className="oh-items">
                  {order.items?.map((item, i) => (
                    <div key={i} className="oh-item">
                      {item.image_url
                        // eslint-disable-next-line @next/next/no-img-element
                        ? <img src={item.image_url} alt={item.title} />
                        : <div className="oh-item-placeholder" />}
                      <div>
                        <p className="oh-item-title">{item.title ?? `Product #${item.product_id}`}</p>
                        <p className="oh-item-qty">{item.quantity} kg · NPR {(item.price * item.quantity).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {order.status === 'pending' && (
                  <button className="oh-cancel-btn" onClick={() => cancelOrder(order.id)}
                    disabled={cancelling === order.id}>
                    {cancelling === order.id ? 'Cancelling…' : 'Cancel Order'}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
