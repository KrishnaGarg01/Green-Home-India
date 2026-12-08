import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { Trash2, Plus, Minus, ShoppingCart, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";

const toastStyle = { background: "var(--bg-card)", color: "var(--text-primary)", border: "1px solid var(--border-normal)", borderRadius: "12px", fontFamily: "Outfit, sans-serif" };

function CartItem({ item }) {
  const { removeItem, updateQty } = useCart();
  return (
    <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-subtle)", borderRadius: 14, padding: "16px", display: "flex", gap: 14, transition: "border-color 0.2s" }}>
      <Link to={`/product/${item.id}`} style={{ width: 80, height: 80, background: "var(--bg-muted)", border: "1px solid var(--border-subtle)", borderRadius: 10, overflow: "hidden", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <img referrerPolicy="no-referrer" src={item.image} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "contain", padding: 6 }} onError={e => { e.target.src = "https://placehold.co/80x80/111e14/5e7d63?text=·"; }} />
      </Link>
      <div style={{ flex: 1, minWidth: 0 }}>
        <Link to={`/product/${item.id}`} style={{ fontWeight: 600, fontSize: "0.9rem", color: "var(--text-primary)", textDecoration: "none", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", lineHeight: 1.4, marginBottom: 4 }}>
          {item.name}
        </Link>
        <span style={{ fontSize: "0.68rem", color: "var(--accent)", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600 }}>{item.category}</span>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10, flexWrap: "wrap", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: "var(--bg-muted)", border: "1px solid var(--border-subtle)", borderRadius: 10, padding: "4px 8px" }}>
            <button className="qty-btn" style={{ width: 28, height: 28 }} onClick={() => updateQty(item.id, item.qty - 1)}><Minus size={12} /></button>
            <span style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--text-primary)", width: 28, textAlign: "center" }}>{item.qty}</span>
            <button className="qty-btn" style={{ width: 28, height: 28 }} onClick={() => { if (item.qty < item.stock) updateQty(item.id, item.qty + 1); else toast.error("Max stock", { style: toastStyle }); }}><Plus size={12} /></button>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontWeight: 800, fontSize: "1rem", color: "var(--text-primary)" }}>₹{(item.price * item.qty).toLocaleString("en-IN")}</span>
            <button onClick={() => { removeItem(item.id); toast.success("Removed", { style: toastStyle }); }} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-dim)", padding: 4, transition: "color 0.2s" }} onMouseOver={e => e.currentTarget.style.color = "#fca5a5"} onMouseOut={e => e.currentTarget.style.color = "var(--text-dim)"}>
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Cart() {
  const { cart, subtotal, itemCount, clearCart } = useCart();

  if (cart.length === 0) return (
    <div className="container-custom" style={{ padding: "80px 0", textAlign: "center" }}>
      <div style={{ width: 72, height: 72, background: "var(--bg-muted)", border: "1px solid var(--border-subtle)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
        <ShoppingCart size={32} style={{ color: "var(--text-dim)" }} />
      </div>
      <h2 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: 8 }}>Your cart is empty</h2>
      <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: 24 }}>Add products to get started</p>
      <Link to="/" className="btn-primary">Browse Products</Link>
    </div>
  );

  return (
    <div className="container-custom" style={{ paddingTop: 28, paddingBottom: 48 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <span className="eyebrow">Your Order</span>
          <h1 style={{ fontSize: "1.8rem", fontWeight: 800, marginTop: 4, letterSpacing: "-0.02em" }}>Cart</h1>
        </div>
        <button className="btn-ghost" onClick={() => { if (confirm("Clear cart?")) { clearCart(); toast.success("Cart cleared", { style: toastStyle }); } }} style={{ fontSize: "0.8rem" }}>
          <Trash2 size={14} /> Clear all
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 20 }} className="lg:grid lg:grid-cols-[1.2fr_0.8fr]">
        {/* Items */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {cart.map(item => <CartItem key={item.id} item={item} />)}
          <Link to="/" style={{ fontSize: "0.82rem", color: "var(--accent)", textDecoration: "none", marginTop: 4 }}>← Continue Shopping</Link>
        </div>

        {/* Summary */}
        <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-subtle)", borderRadius: 16, padding: 24, position: "sticky", top: 88, height: "fit-content" }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: 16 }}>Order Summary</h2>

          <div style={{ maxHeight: 200, overflowY: "auto", marginBottom: 16, display: "flex", flexDirection: "column", gap: 8 }} className="scrollbar-hide">
            {cart.map(item => (
              <div key={item.id} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", gap: 8 }}>
                <span style={{ color: "var(--text-muted)", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.name} ×{item.qty}</span>
                <span style={{ color: "var(--text-primary)", fontWeight: 600, flexShrink: 0 }}>₹{(item.price * item.qty).toLocaleString("en-IN")}</span>
              </div>
            ))}
          </div>

          <div style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: 14, display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", color: "var(--text-muted)" }}>
              <span>Subtotal ({itemCount} items)</span>
              <span style={{ color: "var(--text-primary)", fontWeight: 600 }}>₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", color: "var(--text-muted)" }}>
              <span>Delivery</span>
              <span style={{ color: "var(--text-dim)" }}>At checkout</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "1.05rem", fontWeight: 800, borderTop: "1px solid var(--border-subtle)", paddingTop: 12, marginTop: 4 }}>
              <span style={{ color: "var(--text-primary)" }}>Total</span>
              <span style={{ color: "var(--accent)" }}>₹{subtotal.toLocaleString("en-IN")}+</span>
            </div>
          </div>

          <div style={{ background: "rgba(251,191,36,0.07)", border: "1px solid rgba(251,191,36,0.15)", borderRadius: 10, padding: "10px 14px", marginBottom: 14, fontSize: "0.78rem", color: "#fcd34d", textAlign: "center" }}>
            💵 Cash on Delivery — Pay when it arrives
          </div>

          <Link to="/checkout" className="btn-primary" style={{ width: "100%", padding: "13px", fontSize: "0.95rem", justifyContent: "center" }}>
            Checkout <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
