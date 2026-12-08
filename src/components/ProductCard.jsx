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
    <Link
      to={`/product/${product.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-slate-200/80 bg-white shadow-[0_18px_50px_-28px_rgba(15,23,42,0.38)] transition duration-300 hover:-translate-y-1.5 hover:border-brand-200 hover:shadow-[0_28px_70px_-30px_rgba(21,128,61,0.5)]"
      style={{ textDecoration: "none" }}
    >
      {/* Image zone */}
      <div className="relative aspect-square overflow-hidden bg-[linear-gradient(145deg,#f7fcf7_0%,#e8f5e9_100%)]" style={{ position: "relative" }}>
        <img referrerPolicy="no-referrer"
          src={imgs[0]}
          alt={product.name}
          loading="lazy"
          className="relative z-10 h-full w-full object-contain p-5 transition duration-500 group-hover:scale-110"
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
          <span style={{ position: "absolute", bottom: 8, right: 8, zIndex: 20, background: "rgba(8,15,10,0.75)", border: "1px solid var(--border-normal)", borderRadius: 99, padding: "2px 8px", fontSize: "0.65rem", fontWeight: 700, color: "var(--text-muted)" }}>
            {imgs.length} photos
          </span>
        )}

        {/* Badges */}
        <div style={{ position: "absolute", top: 10, left: 10, display: "flex", flexDirection: "column", gap: 5, zIndex: 20 }}>
          {isOOS && (
            <span className="badge-red" style={{ fontSize: "0.7rem" }}>Out of Stock</span>
          )}
          {!isOOS && discount >= 10 && (
            <span style={{
              display: "inline-flex", alignItems: "center", gap: 3,
              background: "#15803d", color: "#ffffff",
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
      <div className="flex flex-1 flex-col p-4">
        <span className="mb-2 min-h-4 text-[0.68rem] font-semibold uppercase tracking-[0.09em] text-brand-700">
          {product.category}
        </span>

        <h3 className="line-clamp-2 min-h-[2.8rem] text-sm font-semibold leading-5 text-slate-900 transition group-hover:text-brand-800">
          {product.name}
        </h3>

        {/* Price row */}
        <div className="mt-auto flex min-h-11 items-baseline gap-2 pt-3">
          <span className="text-lg font-extrabold tracking-tight text-slate-950">
            ₹{Number(product.price || 0).toLocaleString("en-IN")}
          </span>
          {product.mrp > product.price && (
            <span className="text-xs text-slate-400 line-through">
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
            minHeight: 40,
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
              background: "#f1f5f9",
              borderColor: "#e2e8f0",
              color: "#64748b",
            } : inCart ? {
              background: "#f0fdf4",
              borderColor: "#bbf7d0",
              color: "#166534",
            } : {
              background: "#15803d",
              borderColor: "#166534",
              color: "#ffffff",
              boxShadow: "0 2px 10px rgba(21,128,61,0.25)",
            }),
          }}
        >
          {isOOS ? "Out of Stock" : inCart ? <><Check size={14} /> In Cart</> : <><ShoppingCart size={14} /> Add to Cart</>}
        </button>
      </div>
    </Link>
  );
}
