import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { placeOrder } from "../utils/api";
import { User, Phone, MapPin, Truck, ArrowLeft, Loader2, IndianRupee, ShoppingBag } from "lucide-react";
import toast from "react-hot-toast";

const toastStyle = { background: "var(--bg-card)", color: "var(--text-primary)", border: "1px solid var(--border-normal)", borderRadius: "12px", fontFamily: "Outfit, sans-serif" };

function SectionCard({ icon, title, subtitle, children }) {
  return (
    <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-subtle)", borderRadius: 16, padding: "22px 24px" }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 20 }}>
        <div style={{ width: 38, height: 38, background: "rgba(74,222,128,0.1)", border: "1px solid rgba(74,222,128,0.18)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--accent)", flexShrink: 0 }}>{icon}</div>
        <div>
          <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: 2 }}>{title}</h2>
          {subtitle && <p style={{ fontSize: "0.78rem", color: "var(--text-dim)" }}>{subtitle}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

function Field({ label, error, children, required }) {
  return (
    <div>
      <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "var(--text-muted)", marginBottom: 6 }}>
        {label}{required && <span style={{ color: "#fca5a5", marginLeft: 3 }}>*</span>}
      </label>
      {children}
      {error && <p style={{ color: "#fca5a5", fontSize: "0.75rem", marginTop: 5 }}>⚠ {error}</p>}
    </div>
  );
}

export default function Checkout() {
  const { cart, subtotal, clearCart, itemCount } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [delivery, setDelivery] = useState("");
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [errors, setErrors] = useState({});

  const deliveryNum = Number(delivery) || 0;
  const total = subtotal + deliveryNum;

  const set = f => e => {
    setForm(v => ({ ...v, [f]: e.target.value }));
    if (errors[f]) setErrors(v => ({ ...v, [f]: "" }));
  };

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = "Full name is required";
    else if (form.name.trim().length < 2) e.name = "Name too short";
    const ph = form.phone.trim().replace(/\s|-/g, "");
    if (!ph) e.phone = "Phone number is required";
    else if (!/^\d{10}$/.test(ph)) e.phone = "Enter a valid 10-digit number";
    if (!form.address.trim()) e.address = "Address is required";
    else if (form.address.trim().length < 15) e.address = "Please enter a complete address";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) { toast.error("Please fix errors", { style: toastStyle }); return; }
    if (!cart.length) { toast.error("Cart is empty", { style: toastStyle }); return; }
    setLoading(true);
    try {
      const res = await placeOrder({ customer: { name: form.name.trim(), phone: form.phone.trim().replace(/\s|-/g,""), address: form.address.trim() }, items: cart.map(i => ({ id: i.id, name: i.name, price: i.price, qty: i.qty })), subtotal, delivery: deliveryNum, total });
      if (res.success) { clearCart(); navigate("/order-success", { state: { orderId: res.orderId, name: form.name.trim(), total }, replace: true }); }
      else toast.error(res.error || "Order failed", { style: toastStyle });
    } catch (err) {
      toast.error("Network error. Try again.", { style: toastStyle });
    } finally { setLoading(false); }
  }

  if (!cart.length) return (
    <div className="container-custom" style={{ padding: "80px 0", textAlign: "center" }}>
      <ShoppingBag size={48} style={{ color: "var(--text-dim)", margin: "0 auto 16px" }} />
      <h2 style={{ fontSize: "1.4rem", fontWeight: 800, marginBottom: 8 }}>Nothing to checkout</h2>
      <Link to="/" className="btn-primary">Browse Products</Link>
    </div>
  );

  return (
    <div className="container-custom" style={{ paddingTop: 28, paddingBottom: 56 }}>
      <Link to="/cart" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.82rem", color: "var(--text-muted)", textDecoration: "none", marginBottom: 24 }}>
        <ArrowLeft size={14} /> Back to Cart
      </Link>

      <span className="eyebrow">Checkout</span>
      <h1 style={{ fontSize: "1.8rem", fontWeight: 800, marginTop: 6, marginBottom: 28, letterSpacing: "-0.02em" }}>Confirm & Place Order</h1>

      <div style={{ display: "grid", gap: 20, gridTemplateColumns: "1fr" }} className="lg:grid lg:grid-cols-[1.15fr_0.85fr]">

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <SectionCard icon={<User size={16} />} title="Your Details" subtitle="We'll use this to confirm your order">
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <Field label="Full Name" error={errors.name} required>
                <div style={{ position: "relative" }}>
                  <User size={15} style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "var(--text-dim)", pointerEvents: "none" }} />
                  <input type="text" value={form.name} onChange={set("name")} className={`input-field${errors.name ? " error" : ""}`} style={{ paddingLeft: 38 }} placeholder="Your full name" autoComplete="name" />
                </div>
              </Field>
              <Field label="Mobile Number" error={errors.phone} required>
                <div style={{ position: "relative" }}>
                  <Phone size={15} style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "var(--text-dim)", pointerEvents: "none" }} />
                  <input type="tel" value={form.phone} onChange={set("phone")} className={`input-field${errors.phone ? " error" : ""}`} style={{ paddingLeft: 38 }} placeholder="10-digit mobile number" inputMode="numeric" maxLength={10} autoComplete="tel" />
                </div>
              </Field>
              <Field label="Delivery Address" error={errors.address} required>
                <div style={{ position: "relative" }}>
                  <MapPin size={15} style={{ position: "absolute", left: 13, top: 14, color: "var(--text-dim)", pointerEvents: "none" }} />
                  <textarea value={form.address} onChange={set("address")} className={`input-field${errors.address ? " error" : ""}`} style={{ paddingLeft: 38, height: 110, resize: "none" }} placeholder="House No., Street, Area, City, State, PIN" autoComplete="street-address" />
                </div>
              </Field>
            </div>
          </SectionCard>

          <SectionCard icon={<Truck size={16} />} title="Delivery Charge" subtitle="Enter 0 for free delivery">
            <Field label="Delivery Amount (₹)">
              <div style={{ position: "relative" }}>
                <IndianRupee size={15} style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "var(--text-dim)", pointerEvents: "none" }} />
                <input type="number" min="0" value={delivery} onChange={e => setDelivery(e.target.value)} className="input-field" style={{ paddingLeft: 38 }} placeholder="0" inputMode="numeric" />
              </div>
            </Field>
          </SectionCard>

          <div style={{ background: "rgba(251,191,36,0.06)", border: "1px solid rgba(251,191,36,0.18)", borderRadius: 14, padding: "14px 18px", display: "flex", gap: 12, alignItems: "flex-start" }}>
            <span style={{ fontSize: "1.3rem", flexShrink: 0 }}>💵</span>
            <div>
              <p style={{ fontWeight: 700, color: "#fcd34d", fontSize: "0.9rem", marginBottom: 3 }}>Cash on Delivery Only</p>
              <p style={{ fontSize: "0.78rem", color: "rgba(251,191,36,0.7)" }}>No online payment. Pay in cash when your order is delivered.</p>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary" style={{ padding: "15px", fontSize: "1rem", justifyContent: "center" }}>
            {loading ? <><Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} /> Placing Order…</> : `Place Order — ₹${total.toLocaleString("en-IN")}`}
          </button>
        </form>

        {/* Summary sidebar */}
        <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-subtle)", borderRadius: 16, padding: 22, position: "sticky", top: 88, height: "fit-content" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: 4 }}>Order Summary</h2>
          <p style={{ fontSize: "0.78rem", color: "var(--text-dim)", marginBottom: 16 }}>{itemCount} item{itemCount !== 1 && "s"}</p>

          <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 220, overflowY: "auto", marginBottom: 16 }} className="scrollbar-hide">
            {cart.map(item => (
              <div key={item.id} style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <div style={{ width: 40, height: 40, background: "var(--bg-muted)", border: "1px solid var(--border-subtle)", borderRadius: 8, flexShrink: 0, overflow: "hidden" }}>
                  <img referrerPolicy="no-referrer" src={item.image} alt="" style={{ width: "100%", height: "100%", objectFit: "contain", padding: 4 }} onError={e => { e.target.src = "https://placehold.co/40x40/1a2a1d/5e7d63?text=·"; }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.name}</p>
                  <p style={{ fontSize: "0.7rem", color: "var(--text-dim)" }}>×{item.qty} · ₹{(item.price * item.qty).toLocaleString("en-IN")}</p>
                </div>
              </div>
            ))}
          </div>

          <div style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
            {[
              { l: "Subtotal", v: `₹${subtotal.toLocaleString("en-IN")}` },
              { l: "Delivery", v: deliveryNum === 0 ? "FREE" : `₹${deliveryNum.toLocaleString("en-IN")}`, green: deliveryNum === 0 },
            ].map(r => (
              <div key={r.l} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.83rem" }}>
                <span style={{ color: "var(--text-muted)" }}>{r.l}</span>
                <span style={{ fontWeight: 600, color: r.green ? "var(--accent)" : "var(--text-primary)" }}>{r.v}</span>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "1.05rem", fontWeight: 800, borderTop: "1px solid var(--border-subtle)", paddingTop: 12, marginTop: 4 }}>
              <span style={{ color: "var(--text-primary)" }}>Total</span>
              <span style={{ color: "var(--accent)" }}>₹{total.toLocaleString("en-IN")}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
