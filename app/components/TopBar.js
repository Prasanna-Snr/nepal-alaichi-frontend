'use client';
import { useState, useEffect } from 'react';
import AuthModal from './AuthModal';
import CartDrawer from './CartDrawer';
import OrderHistory from './OrderHistory';
import { useCart } from '../context/CartContext';

export default function TopBar({ location = '📍 Birtamode & Kathmandu, Nepal' }) {
  const [modal,        setModal]        = useState(null);
  const [user,         setUser]         = useState(null);
  const [cartOpen,     setCartOpen]     = useState(false);
  const [profileOpen,  setProfileOpen]  = useState(false);
  const { totalItems } = useCart();

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
  }, []);

  function handleLoginSuccess() {
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
    setModal(null);
  }

  function logout() {
    localStorage.removeItem('user');
    setUser(null);
  }

  return (
    <>
      <div className="top-bar">
        <div>{location}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>

          {/* Cart icon */}
          <div className="tb-cart" onClick={() => setCartOpen(true)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
            </svg>
            {totalItems > 0 && <span className="tb-cart-badge">{totalItems}</span>}
          </div>

          {user ? (
            <div className="tb-profile">
              <span className="tb-avatar"><i className="fa-solid fa-circle-user"></i></span>
              <span className="tb-name tb-name-clickable" onClick={() => setProfileOpen(true)}>
                {user.full_name}
              </span>
              <button className="tb-logout-btn" onClick={logout}>Logout</button>
            </div>
          ) : (
            <button className="login-btn" onClick={() => setModal('login')}>
              LOGIN / REGISTER
            </button>
          )}
        </div>
      </div>

      {cartOpen    && <CartDrawer    onClose={() => setCartOpen(false)} />}
      {profileOpen && <OrderHistory  user={user} onClose={() => setProfileOpen(false)} />}

      {modal && (
        <AuthModal
          mode={modal}
          onSwitch={setModal}
          onClose={handleLoginSuccess}
        />
      )}
    </>
  );
}
