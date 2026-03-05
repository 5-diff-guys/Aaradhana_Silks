import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import Navbar from "./nav";
import StarRating from "../review_components/StarRating/StarRating";
import ReviewDisplay from "../review_components/ReviewDisplay/ReviewDisplay";
import API_BASE_URL from "../config/api";
import "../styles/productDetail.css";

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [activeImg, setActiveImg] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [inWishlist, setInWishlist] = useState(false);

  /* ── fetch product ── */
  useEffect(() => { fetchProduct(); }, [id]);

  useEffect(() => {
    const check = async () => {
      const user = JSON.parse(localStorage.getItem("user"));
      const token = localStorage.getItem("token");
      if (!user || !token || !product) return;
      try {
        const res = await fetch(
          `${API_BASE_URL}/api/users/${user.id}/wishlist/check/${product.id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (res.ok) { const d = await res.json(); setInWishlist(d.inWishlist); }
      } catch { }
    };
    check();
  }, [product]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/products/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Product not found");
      setProduct(await res.json());
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const getImages = () => {
    if (!product?.images) return ["https://via.placeholder.com/500x600?text=No+Image"];
    if (Array.isArray(product.images)) return product.images;
    return [product.images.front, product.images.back].filter(Boolean);
  };

  const getPrice = () => {
    if (!product) return 0;
    if (product.isDiscountActive && product.discountedPrice && product.discountedPrice < product.price)
      return product.discountedPrice;
    return product.price;
  };

  const hasDiscount = () =>
    product?.isDiscountActive && product?.discountedPrice && product.discountedPrice < product.price;

  /* ── actions ── */
  const requireLogin = (path) => {
    if (!localStorage.getItem("token")) {
      navigate("/login", { state: { from: path } });
      return true;
    }
    return false;
  };

  const handleAddToCart = async () => {
    if (requireLogin(`/product/${id}`)) return;
    if (!selectedSize && product.size?.length > 0) { alert("Please select a size!"); return; }
    await addToCart({ ...product, selectedSize, selectedColor, quantity, price: getPrice() });
  };

  const handleBuyNow = async () => {
    if (requireLogin(`/product/${id}`)) return;
    if (!selectedSize && product.size?.length > 0) { alert("Please select a size!"); return; }
    await addToCart({ ...product, selectedSize, selectedColor, quantity, price: getPrice() });
    navigate("/cart");
  };

  const handleWishlistToggle = async () => {
    if (requireLogin("/login")) return;
    const user = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
    try {
      if (inWishlist) {
        const res = await fetch(`${API_BASE_URL}/api/users/${user.id}/wishlist/${product.id}`, { method: "DELETE", headers });
        if (res.ok) setInWishlist(false);
      } else {
        const res = await fetch(`${API_BASE_URL}/api/users/${user.id}/wishlist`, {
          method: "POST", headers, body: JSON.stringify({ productId: product.id }),
        });
        if (res.ok) setInWishlist(true);
      }
    } catch { }
  };

  /* ── states ── */
  if (loading) return (
    <div className="pd-loading page-content">
      <div style={{ width: 48, height: 48, border: "3px solid #E8E0D5", borderTopColor: "#8B1A1A", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <p style={{ color: "#888" }}>Loading product…</p>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (error) return (
    <>
      <Navbar />
      <div className="pd-error page-content">
        <h2>Product not found</h2>
        <p style={{ color: "#888" }}>{error}</p>
        <button className="btn-primary" onClick={() => navigate("/home")}>← Back to Shop</button>
      </div>
    </>
  );

  if (!product) return null;

  const images = getImages();

  return (
    <>
      <Navbar />
      <main className="pd-page page-content">
        <div className="container">

          {/* Breadcrumb */}
          <nav className="pd-breadcrumb">
            <button className="pd-back" onClick={() => navigate("/home")}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M19 12H5M12 5l-7 7 7 7" />
              </svg>
              Back to Shop
            </button>
            <span className="pd-bc-sep">/</span>
            <span className="pd-bc-cat">{product.category}</span>
            <span className="pd-bc-sep">/</span>
            <span className="pd-bc-name">{product.name}</span>
          </nav>

          {/* Main grid */}
          <div className="pd-grid">

            {/* ── Images ── */}
            <div className="pd-images">
              <div className="pd-main-img">
                <img
                  src={images[activeImg]}
                  alt={product.name}
                  loading="lazy"
                  onError={e => { e.target.src = "https://via.placeholder.com/500x600?text=No+Image"; }}
                />
                {hasDiscount() && (
                  <span className="pd-discount-badge">{product.discountPercentage}% OFF</span>
                )}
              </div>

              {images.length > 1 && (
                <div className="pd-thumbnails">
                  {images.map((img, i) => (
                    <button
                      key={i}
                      className={`pd-thumb${i === activeImg ? " active" : ""}`}
                      onClick={() => setActiveImg(i)}
                    >
                      <img src={img} alt={`${product.name} ${i + 1}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ── Info ── */}
            <div className="pd-info">
              {product.category && <p className="pd-category">{product.category}</p>}
              <h1 className="pd-name">{product.name}</h1>
              {product.brand && <p className="pd-brand">by {product.brand}</p>}

              {/* Rating */}
              <div className="pd-rating">
                <StarRating rating={product.averageRating || 0} size="medium" />
                <span className="pd-reviews-count">({product.totalReviews || 0} reviews)</span>
              </div>

              {/* Price */}
              <div className="pd-price-section">
                <span className="pd-price-main">₹{getPrice()}</span>
                {hasDiscount() && (
                  <>
                    <span className="pd-price-old">₹{product.price}</span>
                    <span className="pd-price-save">Save ₹{product.price - product.discountedPrice}</span>
                  </>
                )}
              </div>

              <hr className="pd-divider" />

              {/* Colors */}
              {product.colors?.length > 0 && (
                <div className="pd-option-section">
                  <p className="pd-option-label">COLOR: <strong>{selectedColor || "SELECT"}</strong></p>
                  <div className="pd-color-options">
                    {product.colors.map((c, i) => (
                      <button
                        key={i}
                        className={`pd-color-btn${selectedColor === c ? " active" : ""}`}
                        onClick={() => setSelectedColor(c)}
                      >{c}</button>
                    ))}
                  </div>
                </div>
              )}

              {/* Sizes */}
              {product.size?.length > 0 && (
                <div className="pd-option-section">
                  <p className="pd-option-label">SIZE: <strong>{selectedSize || "SELECT"}</strong></p>
                  <div className="pd-size-options">
                    {product.size.map((s, i) => (
                      <button
                        key={i}
                        className={`pd-size-btn${selectedSize === s ? " active" : ""}`}
                        onClick={() => setSelectedSize(s)}
                      >{s}</button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div className="pd-option-section">
                <p className="pd-option-label">QUANTITY</p>
                <div className="pd-qty-wrap">
                  <button className="pd-qty-btn" onClick={() => setQuantity(q => Math.max(1, q - 1))}>−</button>
                  <span className="pd-qty-val">{quantity}</span>
                  <button className="pd-qty-btn" onClick={() => setQuantity(q => Math.min(10, q + 1))}>+</button>
                </div>
              </div>

              <p className="pd-total">
                Total: <strong>₹{(getPrice() * quantity).toLocaleString()}</strong>
              </p>

              {/* Action buttons */}
              <div className="pd-actions">
                <button className="btn-primary pd-cart-btn" onClick={handleAddToCart}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0" />
                  </svg>
                  Add to Cart
                </button>
                <button className="btn-secondary pd-buy-btn" onClick={handleBuyNow}>
                  Buy Now
                </button>
                <button
                  className={`pd-wish-btn${inWishlist ? " active" : ""}`}
                  onClick={handleWishlistToggle}
                  title={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill={inWishlist ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                    <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
                  </svg>
                </button>
              </div>

              {/* Trust badges */}
              <div className="pd-badges">
                {[
                  ["Free shipping on orders above ₹499"],
                  ["30-day easy return & exchange"],
                  ["Secure payment — 100% safe checkout"],
                ].map(([text], i) => (
                  <div key={i} className="pd-badge">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                    {text}
                  </div>
                ))}
              </div>

              {/* Product details */}
              <div className="pd-details">
                <h3>Product Details</h3>
                {product.description && <p>{product.description}</p>}
                <div className="pd-detail-list">
                  {product.material && <div className="pd-detail-item"><span>Material</span><span>{product.material}</span></div>}
                  {product.care && <div className="pd-detail-item"><span>Care</span><span>{product.care}</span></div>}
                  {product.fit && <div className="pd-detail-item"><span>Fit</span><span>{product.fit}</span></div>}
                  <div className="pd-detail-item">
                    <span>Origin</span><span>{product.countryOfOrigin || "India"}</span>
                  </div>
                  {product.manufacturer && (
                    <div className="pd-detail-item"><span>Brand</span><span>{product.manufacturer}</span></div>
                  )}
                  <div className="pd-detail-item">
                    <span>Returns</span><span>30-day no-questions-asked return policy</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Reviews */}
          <ReviewDisplay productId={product.id} />
        </div>
      </main>
    </>
  );
}

export default ProductDetail;