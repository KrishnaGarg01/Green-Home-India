import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { ShoppingCart, Minus, Plus, ArrowLeft, Truck, Tag, Shield, RefreshCcw } from "lucide-react";
import toast from "react-hot-toast";
import { fetchProduct } from "../utils/api";
import { useCart } from "../context/CartContext";
import ImageGallery from "../components/ImageGallery";
import { getImages } from "../utils/images";

const toastStyle = { background: "var(--bg-card)", color: "var(--text-primary)", border: "1px solid var(--border-normal)", borderRadius: "12px", fontFamily: "Outfit, sans-serif" };

function Skeleton() {
  return (
    <div className="container-custom" style={{ paddingTop: 32, paddingBottom: 48 }}>
      <div className="skeleton" style={{ height: 16, width: 100, borderRadius: 8, marginBottom: 28 }} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32 }}>
        <div className="skeleton" style={{ aspectRatio: 1, borderRadius: 16 }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {[100, 260, 120, 200, 180, 160].map((w, i) => (
            <div key={i} className="skeleton" style={{ height: i === 1 ? 48 : 20, width: `${w}px`, maxWidth: "100%", borderRadius: 8 }} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const { addItem, updateQty, getItemQty } = useCart();
  const qty = getItemQty(id);

  useEffect(() => {
    setLoading(true); setNotFound(false);
    fetchProduct(id).then(r => {
      if (r.success && r.product) setProduct(r.product); else setNotFound(true);
    }).catch(() => setNotFound(true)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Skeleton />;

  if (notFound || !product) return (
    <div className="container-custom" style={{ paddingTop: 80, paddingBottom: 80, textAlign: "center" }}>
      <p style={{ fontSize: "3rem", marginBottom: 16 }}>🔍</p>
      <h2 style={{ fontSize: "1.5rem", marginBottom: 8, color: "var(--text-primary)" }}>Product not found</h2>
      <p style={{ color: "var(--text-muted)", marginBottom: 24 }}>This item may have been removed.</p>
      <Link to="/" className="btn-primary">Back to Catalog</Link>
    </div>
  );

  const stock = Number(product.stock) || 50;
  const isOOS = stock <= 0 || String(product.status).toLowerCase() === "out of stock";
  const discount = product.mrp && Number(product.mrp) > Number(product.price)
    ? Math.round(((Number(product.mrp) - Number(product.price)) / Number(product.mrp)) * 100) : 0;
  const savings = discount > 0 ? Number(product.mrp) - Number(product.price) : 0;

  const perks = [
    { icon: <Truck size={15} />, t: "Pan India Delivery", s: "Fast shipping" },
    { icon: <Tag size={15} />,   t: "Cash on Delivery",   s: "Pay on arrival" },
    { icon: <Shield size={15} />, t: "Genuine Product",   s: "Quality assured" },
    { icon: <RefreshCcw size={15} />, t: "Easy Support",  s: "Quick help" },
  ];

  return (
    <div className="container-custom" style={{ paddingTop: 28, paddingBottom: 56 }}>
      {/* Breadcrumb */}
      <nav style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 28, fontSize: "0.82rem", color: "var(--text-dim)" }}>
        <Link to="/" style={{ color: "var(--text-dim)", textDecoration: "none", display: "flex", alignItems: "center", gap: 5 }}>
          <ArrowLeft size={14} /> Catalog
        </Link>
        <span>/</span>
        <span style={{ color: "var(--accent)", fontSize: "0.78rem" }}>{product.category}</span>
      </nav>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32, alignItems: "start" }} className="block md:grid">

        {/* Image gallery */}
        <ImageGallery images={getImages(product)} alt={product.name}>
          {discount > 0 && !isOOS && (
            <div style={{ position: "absolute", top: 14, left: 14, zIndex: 3, background: "var(--accent-strong)", color: "#ecfdf5", borderRadius: 99, padding: "4px 12px", fontSize: "0.78rem", fontWeight: 700, boxShadow: "0 0 12px rgba(21,128,61,0.5)" }}>
              {discount}% OFF
            </div>
          )}
          {isOOS && (
            <div style={{ position: "absolute", top: 14, left: 14, zIndex: 3 }} className="badge-red">Out of Stock</div>
          )}
        </ImageGallery>

        {/* Info */}
        <div className="animate-fade-in" style={{ marginTop: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
            <span className="eyebrow">{product.category}</span>
            {product.brand && <span style={{ fontSize: "0.72rem", color: "var(--text-dim)", background: "var(--bg-muted)", border: "1px solid var(--border-subtle)", borderRadius: 99, padding: "2px 10px" }}>{product.brand}</span>}
          </div>

          <h1 style={{ fontSize: "clamp(1.4rem, 3vw, 2rem)", fontWeight: 800, color: "var(--text-primary)", lineHeight: 1.15, marginBottom: 20 }}>
            {product.name}
          </h1>

          {/* Price card */}
          <div style={{ background: "var(--bg-muted)", border: "1px solid var(--border-subtle)", borderRadius: 14, padding: "16px 20px", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap", marginBottom: savings > 0 ? 6 : 0 }}>
              <span style={{ fontSize: "2.2rem", fontWeight: 900, color: "var(--text-primary)", letterSpacing: "-0.03em" }}>
                ₹{Number(product.price || 0).toLocaleString("en-IN")}
              </span>
              {discount > 0 && <>
                <span style={{ fontSize: "1.1rem", color: "var(--text-dim)", textDecoration: "line-through" }}>₹{Number(product.mrp).toLocaleString("en-IN")}</span>
                <span style={{ background: "rgba(74,222,128,0.12)", color: "var(--accent)", border: "1px solid rgba(74,222,128,0.2)", borderRadius: 99, padding: "3px 10px", fontSize: "0.78rem", fontWeight: 700 }}>{discount}% off</span>
              </>}
            </div>
            {savings > 0 && <p style={{ fontSize: "0.82rem", color: "var(--accent)", fontWeight: 600 }}>You save ₹{savings.toLocaleString("en-IN")}</p>}
          </div>

          {/* Stock status */}
          <div style={{ marginBottom: 16 }}>
            {isOOS ? <span className="badge-red">Out of Stock</span>
              : stock <= 10 ? <span className="badge-amber">⚡ Only {stock} left</span>
              : <span className="badge-green">✓ In Stock ({stock} units)</span>}
          </div>

          {/* Description */}
          {product.description && (
            <p style={{ fontSize: "0.875rem", color: "var(--text-muted)", lineHeight: 1.75, marginBottom: 22, borderLeft: "2px solid var(--border-normal)", paddingLeft: 14 }}>
              {product.description}
            </p>
          )}

          {/* Cart controls */}
          {!isOOS && (
            <div style={{ marginBottom: 22 }}>
              {qty > 0 ? (
                <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, background: "var(--bg-muted)", border: "1px solid var(--border-normal)", borderRadius: 12, padding: "6px 10px" }}>
                    <button className="qty-btn" onClick={() => updateQty(id, qty - 1)}><Minus size={14} /></button>
                    <span style={{ width: 36, textAlign: "center", fontWeight: 800, fontSize: "1.1rem", color: "var(--text-primary)" }}>{qty}</span>
                    <button className="qty-btn" onClick={() => { if (qty < stock) updateQty(id, qty + 1); else toast.error("Max stock", { style: toastStyle }); }} disabled={qty >= stock}><Plus size={14} /></button>
                  </div>
                  <Link to="/cart" className="btn-primary" style={{ flex: 1, minWidth: 140, justifyContent: "center" }}>
                    <ShoppingCart size={16} /> View Cart
                  </Link>
                </div>
              ) : (
                <button className="btn-primary" style={{ width: "100%", padding: "14px", fontSize: "1rem" }} onClick={() => { addItem({ ...product, stock }); toast.success("Added to cart!", { style: toastStyle }); }}>
                  <ShoppingCart size={18} /> Add to Cart
                </button>
              )}
            </div>
          )}

          {isOOS && (
            <div style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 12, padding: "12px 16px", marginBottom: 22, fontSize: "0.875rem", color: "#fca5a5" }}>
              This item is currently out of stock. Check back soon.
            </div>
          )}

          {/* Perks */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {perks.map(p => (
              <div key={p.t} style={{ background: "var(--bg-muted)", border: "1px solid var(--border-subtle)", borderRadius: 12, padding: "12px 14px", display: "flex", alignItems: "flex-start", gap: 10 }}>
                <div style={{ width: 32, height: 32, background: "rgba(74,222,128,0.1)", border: "1px solid rgba(74,222,128,0.15)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--accent)", flexShrink: 0 }}>{p.icon}</div>
                <div>
                  <p style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: 2 }}>{p.t}</p>
                  <p style={{ fontSize: "0.72rem", color: "var(--text-dim)" }}>{p.s}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
