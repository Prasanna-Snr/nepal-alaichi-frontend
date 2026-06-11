'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '../../../context/CartContext';

export default function ProductDetail({ product }) {
  const router = useRouter();
  const { addToCart } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  function decrease() { setQty((q) => Math.max(1, q - 1)); }
  function increase() { setQty((q) => Math.min(product.quantity, q + 1)); }

  function handleAddToCart() {
    addToCart(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <div className="content-area">
      <button className="btn-back" onClick={() => router.back()}>
        ← Back
      </button>

      <div className="product-detail">
        <div className="product-detail-img">
          {product.image_url
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={product.image_url} alt={product.title} />
            : <div className="product-detail-img-placeholder">No image</div>
          }
        </div>

        <div className="product-detail-info">
          <h1 className="product-detail-title">{product.title}</h1>

          {product.description && (
            <p className="product-detail-desc">{product.description}</p>
          )}

          <div className="product-detail-price">NPR {product.price} <span>/ kg</span></div>


          {product.quantity > 0 && (
            <>
              <div className="qty-selector">
                <button onClick={decrease} disabled={qty <= 1}>−</button>
                <span>{qty} kg</span>
                <button onClick={increase} disabled={qty >= product.quantity}>+</button>
              </div>

              <div className="product-detail-total">
                Total: <strong>NPR {(product.price * qty).toLocaleString()}</strong>
              </div>

              <button className="btn-submit btn-cart-detail" style={{ marginTop: 16 }} onClick={handleAddToCart}>
                {added ? '✔ Added to Cart!' : 'Add to Cart'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
