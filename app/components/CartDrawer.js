'use client';
import { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext';
import AuthModal from './AuthModal';

const SHIPPING = 150;
const PAYMENT_METHODS = [
  { id: 'cod',    label: 'Cash on Delivery' },
  { id: 'esewa',  label: 'eSewa'            },
  { id: 'khalti', label: 'Khalti'           },
];

const STEP_TITLES = { cart: 'Your Cart', checkout: 'Checkout', confirm: 'Confirm Order' };
const PREV_STEP   = { checkout: 'cart', confirm: 'checkout' };

const EMPTY_ADDRESS = { city: '', area: '', street: '' };

export default function CartDrawer({ onClose }) {
  const { items, updateQty, removeFromCart, totalPrice, clearCart } = useCart();
  const [step,    setStep]    = useState('cart');
  const [address, setAddress] = useState(EMPTY_ADDRESS);
  const [payment, setPayment] = useState('cod');
  const [modal,   setModal]   = useState(false);
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
    return () => { document.body.style.overflow = ''; };
  }, []);

  function handleCheckout() {
    const stored = localStorage.getItem('user');
    if (!stored) { setModal(true); return; }
    setUser(JSON.parse(stored));
    setStep('checkout');
  }

  function handleLoginSuccess() {
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
    setModal(false);
    setStep('checkout');
  }

  function handleReview(e) {
    e.preventDefault();
    setStep('confirm');
  }

  function addr(k, v) { setAddress((a) => ({ ...a, [k]: v })); }

  async function confirmOrder() {
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id:        user.user_id,
          address:        `${address.street}, ${address.area}, ${address.city}`,
          payment_method: payment,
          total_price:    totalPrice + SHIPPING,
          items:          items.map((i) => ({ product_id: i.id, quantity: i.qty, price: i.price })),
        }),
      });
      if (res.ok) {
        clearCart();
        setSuccess(true);
      }
    } finally {
      setLoading(false);
    }
  }

  const selectedMethod = PAYMENT_METHODS.find((m) => m.id === payment);

  return (
    <>
      <div className="cart-overlay" onClick={onClose}>
        <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>

          {/* Header */}
          <div className="cart-drawer-head">
            {PREV_STEP[step] && (
              <button className="cart-back" onClick={() => setStep(PREV_STEP[step])}>← Back</button>
            )}
            <h3>{STEP_TITLES[step]}</h3>
            <button className="cart-close" onClick={onClose}>✕</button>
          </div>

          {/* ── STEP: CART ── */}
          {step === 'cart' && (
            items.length === 0 ? <p className="cart-empty">Your cart is empty.</p> : (
              <>
                <div className="cart-items">
                  {items.map((item) => (
                    <div key={item.id} className="cart-item">
                      <div className="cart-item-img">
                        {item.image_url
                          ? <img src={item.image_url} alt={item.title} />
                          : <div className="cart-item-img-placeholder" />}
                      </div>
                      <div className="cart-item-body">
                        <div className="cart-item-info">
                          <span className="cart-item-title">{item.title}</span>
                          <span className="cart-item-price">NPR {item.price} / kg</span>
                        </div>
                        <div className="cart-item-actions">
                          <button onClick={() => updateQty(item.id, item.qty - 1)} disabled={item.qty <= 1}>−</button>
                          <span>{item.qty} kg</span>
                          <button onClick={() => updateQty(item.id, item.qty + 1)}>+</button>
                          <div className="cart-item-subtotal">NPR {(item.price * item.qty).toLocaleString()}</div>
                          <button className="cart-item-remove" onClick={() => removeFromCart(item.id)}>
                            <i className="fa-solid fa-trash"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="cart-footer">
                  <div className="cart-total">Total: <strong>NPR {totalPrice.toLocaleString()}</strong></div>
                  <button className="btn-submit" style={{ width: '100%' }} onClick={handleCheckout}>
                    Proceed to Checkout
                  </button>
                </div>
              </>
            )
          )}

          {/* ── STEP: CHECKOUT ── */}
          {step === 'checkout' && (
            <form className="cart-payment" onSubmit={handleReview}>
              <p className="cart-payment-label">Delivery Address</p>
              <div className="form-group">
                <label className="lbl">City</label>
                <input className="inp" placeholder="e.g. Kathmandu" required
                  value={address.city} onChange={(e) => addr('city', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="lbl">Area</label>
                <input className="inp" placeholder="e.g. Baneshwor" required
                  value={address.area} onChange={(e) => addr('area', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="lbl">Street Address</label>
                <input className="inp" placeholder="e.g. House 12, Lane 3" required
                  value={address.street} onChange={(e) => addr('street', e.target.value)} />
              </div>

              <p className="cart-payment-label" style={{ marginTop: 16 }}>Payment Method</p>
              {PAYMENT_METHODS.map((m) => (
                <label key={m.id} className={`payment-option ${payment === m.id ? 'selected' : ''}`}>
                  <input type="radio" name="payment" value={m.id}
                    checked={payment === m.id} onChange={() => setPayment(m.id)} />
                  <span>{m.label}</span>
                </label>
              ))}

              <div className="cart-footer" style={{ marginTop: 'auto' }}>
                <button type="submit" className="btn-submit" style={{ width: '100%' }}>
                  Review Order
                </button>
              </div>
            </form>
          )}

          {/* ── STEP: CONFIRM ── */}
          {step === 'confirm' && user && (
            success ? (
              <div className="cart-payment" style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
                <p style={{ fontSize: 40, marginBottom: 12 }}>✓</p>
                <h3>Order Placed!</h3>
                <p style={{ color: '#666', fontSize: 14 }}>Your order has been received and is being processed.</p>
                <button className="btn-submit" style={{ marginTop: 24, width: '100%' }} onClick={onClose}>Close</button>
              </div>
            ) : (
            <div className="cart-payment">
              <div className="confirm-section">
                <p className="confirm-row"><span>Name</span><strong>{user.full_name}</strong></p>
                <p className="confirm-row"><span>Phone</span><strong>{user.phone}</strong></p>
                <p className="confirm-row"><span>Address</span>
                  <strong>{address.street}, {address.area}, {address.city}</strong>
                </p>
                <p className="confirm-row"><span>Payment</span>
                  <strong>{selectedMethod.label}</strong>
                </p>
              </div>

              <div className="confirm-section">
                <p className="cart-payment-label">Items</p>
                {items.map((item) => (
                  <p key={item.id} className="confirm-row">
                    <span>{item.title} × {item.qty} kg</span>
                    <strong>NPR {(item.price * item.qty).toLocaleString()}</strong>
                  </p>
                ))}
                <p className="confirm-row"><span>Shipping</span><strong>NPR {SHIPPING}</strong></p>
                <p className="confirm-row confirm-total">
                  <span>Total</span><strong>NPR {(totalPrice + SHIPPING).toLocaleString()}</strong>
                </p>
              </div>

              <div className="cart-footer" style={{ marginTop: 'auto' }}>
                <button className="btn-submit" style={{ width: '100%' }} onClick={confirmOrder} disabled={loading}>
                  {loading ? 'Placing Order…' : 'Confirm Order'}
                </button>
              </div>
            </div>
            )
          )}

        </div>
      </div>

      {modal && <AuthModal mode="login" onSwitch={() => {}} onClose={handleLoginSuccess} />}
    </>
  );
}
