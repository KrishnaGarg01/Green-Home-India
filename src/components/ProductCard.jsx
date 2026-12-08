import { Link } from "react-router-dom";
import { ShoppingCart, Check, Zap } from "lucide-react";
import { useCart } from "../context/CartContext.jsx";
import toast from "react-hot-toast";
import { getImages } from "../utils/images";

function getStock(v) {
  const n = Number(v);
  return isNaN(n) ? 50 : n;
}

export default function ProductCard({ product }) {
  const { addItem, isInCart } = useCart();
  const stock = getStock(product.stock);
  const isOOS = stock <= 0 || String(product.status).toLowerCase() === "out of stock";
  const inCart = isInCart(product.id);
  const imgs = getImages(product);
  const discount = product.mrp && product.price
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0;

  function handleAdd(e) {
    e.preventDefault(); e.stopPropagation();
    if (isOOS) return;
    addItem({ ...product, stock });
    toast.success(`Added to cart!`, {
      style: { background: "var(--bg-card)", color: "var(--text-primary)", border: "1px solid var(--border-normal)", borderRadius: "12px", fontFamily: "Outfit, sans-serif" }
    });
  }

  return (
    <Link to={`/product/${product.id}`} className="product-card group" style={{ textDecoration: "none" }}>
      {/* Image zone */}
      <div className="product-card-img" style={{ position: "relative" }}>
        <img referrerPolicy="no-referrer"
          src={imgs[0]}
          alt={product.name}
          loading="lazy"
          onError={e => { e.target.src = "https://placehold.co/300x300/111e14/5e7d63?text=No+Image"; }}
        />
        {imgs[1] && (
          <img referrerPolicy="no-referrer"
            src={imgs[1]}
            alt=""
            loading="lazy"
            className="opacity-0 group-hover:opacity-100"
            style={{ position: "absolute", inset: 0, background: "var(--bg-card)", transition: "opacity 0.35s" }}
            onError={e => { e.target.style.display = "none"; }}
          />
        )}
        {imgs.length > 1 && (
          <span style={{ position: "absolute", bottom: 8, right: 8, zIndex: 2, background: "rgba(8,15,10,0.75)", border: "1px solid var(--border-normal)", borderRadius: 99, padding: "2px 8px", fontSize: "0.65rem", fontWeight: 700, color: "var(--text-muted)" }}>
            {imgs.length} photos
          </span>
        )}

        {/* Badges */}
        <div style={{ position: "absolute", top: 10, left: 10, display: "flex", flexDirection: "column", gap: 5, zIndex: 2 }}>
          {isOOS && (
            <span className="badge-red" style={{ fontSize: "0.7rem" }}>Out of Stock</span>
          )}
          {!isOOS && discount >= 10 && (
            <span style={{
              display: "inline-flex", alignItems: "center", gap: 3,
              background: "var(--accent-strong)", color: "#ecfdf5",
              borderRadius: 99, padding: "3px 9px",
              fontSize: "0.7rem", fontWeight: 700,
              boxShadow: "0 0 10px rgba(21,128,61,0.5)",
            }}>
              <Zap size={10} /> {discount}% off
            </span>
          )}
        </div>

        {/* Hover overlay */}
        <div style={{
          position: "absolute", inset: 0,
          background: "rgba(74,222,128,0.04)",
          opacity: 0,
          transition: "opacity 0.3s",
        }} className="group-hover:opacity-100" />
      </div>

      {/* Content */}
      <div style={{ padding: "14px 14px 12px", display: "flex", flexDirection: "column", flex: 1 }}>
        <span style={{ fontSize: "0.68rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.09em", color: "var(--accent)", marginBottom: 5 }}>
          {product.category}
        </span>

        <h3 style={{
          fontSize: "0.855rem", fontWeight: 600, lineHeight: 1.4,
          color: "var(--text-primary)", marginBottom: "auto",
          display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
          transition: "color 0.2s",
        }} className="group-hover:text-accent">
          {product.name}
        </h3>

        {/* Price row */}
        <div style={{ display: "flex", alignItems: "baseline", gap: 7, margin: "10px 0 12px" }}>
          <span style={{ fontSize: "1.15rem", fontWeight: 800, color: "var(--text-primary)", letterSpacing: "-0.02em" }}>
            ₹{Number(product.price || 0).toLocaleString("en-IN")}
          </span>
          {product.mrp > product.price && (
            <span style={{ fontSize: "0.75rem", color: "var(--text-dim)", textDecoration: "line-through" }}>
              ₹{Number(product.mrp).toLocaleString("en-IN")}
            </span>
          )}
        </div>

        {/* CTA */}
        <button
          type="button"
          onClick={handleAdd}
          disabled={isOOS}
          style={{
            width: "100%",
            padding: "8px 12px",
            borderRadius: 9,
            fontSize: "0.82rem",
            fontWeight: 600,
            fontFamily: "Outfit, sans-serif",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
            cursor: isOOS ? "not-allowed" : "pointer",
            transition: "all 0.2s",
            border: "1px solid",
            ...(isOOS ? {
              background: "var(--bg-muted)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-dim)",
            } : inCart ? {
              background: "rgba(74,222,128,0.1)",
              borderColor: "rgba(74,222,128,0.25)",
              color: "var(--accent)",
            } : {
              background: "var(--accent-strong)",
              borderColor: "rgba(74,222,128,0.3)",
              color: "#ecfdf5",
              boxShadow: "0 2px 10px rgba(21,128,61,0.35)",
            }),
          }}
        >
          {isOOS ? "Out of Stock" : inCart ? <><Check size={14} /> In Cart</> : <><ShoppingCart size={14} /> Add to Cart</>}
        </button>
      </div>
    </Link>
  );
}
