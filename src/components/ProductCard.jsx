import { Link } from "react-router-dom";
import { ShoppingCart, Eye, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";
import { useCart } from "../context/CartContext.jsx";
import { normalizeProduct } from "../utils/productState";

export default function ProductCard({ product }) {
  const { addItem, isInCart } = useCart();
  const normalizedProduct = normalizeProduct(product);
  const { stock, isOutOfStock } = normalizedProduct;
  const inCart = isInCart(normalizedProduct.id);

  const discount =
    normalizedProduct.mrp && normalizedProduct.price
      ? Math.round(
          ((normalizedProduct.mrp - normalizedProduct.price) / normalizedProduct.mrp) * 100
        )
      : 0;

  function handleAddToCart(event) {
    event.preventDefault();
    event.stopPropagation();

    if (isOutOfStock) return;

    addItem(normalizedProduct);
    toast.success(`${normalizedProduct.name} added to cart!`);
  }

  return (
    <Link
      to={`/product/${normalizedProduct.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-slate-200/80 bg-white shadow-[0_18px_50px_-28px_rgba(15,23,42,0.38)] transition duration-300 hover:-translate-y-1.5 hover:border-brand-200 hover:shadow-[0_28px_70px_-30px_rgba(21,128,61,0.5)]"
    >
      <div className="relative aspect-square overflow-hidden bg-[linear-gradient(145deg,#f7fcf7_0%,#e8f5e9_100%)]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(187,247,208,0.55),transparent_44%)]" />
        <img
          src={normalizedProduct.image}
          alt={normalizedProduct.name}
          className="relative z-10 h-full w-full object-contain p-5 transition duration-500 group-hover:scale-110"
          loading="lazy"
          onError={(event) => {
            event.target.src =
              "https://placehold.co/300x300/f3f4f6/94a3b8?text=No+Image";
          }}
        />

        <div className="absolute left-3 top-3 z-20 flex flex-col gap-2">
          {isOutOfStock && <span className="badge-red">Out of Stock</span>}
          {!isOutOfStock && discount > 0 && (
            <span className="badge bg-lime-300 text-slate-900">{discount}% OFF</span>
          )}
        </div>

        <div className="absolute inset-x-3 bottom-3 z-20 flex translate-y-2 items-center justify-center opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <span className="inline-flex items-center gap-2 rounded-full bg-slate-950/85 px-3 py-1.5 text-xs font-medium text-white shadow-lg">
            <Eye className="h-3.5 w-3.5" />
            Open details
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4.5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-brand-700">
            {normalizedProduct.category}
          </span>
          <span className="text-[11px] text-slate-400">
            {normalizedProduct.brand || "Green Home"}
          </span>
        </div>

        <h3 className="min-h-[44px] text-sm font-semibold leading-6 text-slate-900 transition group-hover:text-brand-800">
          {normalizedProduct.name}
        </h3>

        <div className="mt-4 flex items-end gap-2">
          <span className="text-xl font-bold tracking-tight text-slate-950">
            ₹{Number(normalizedProduct.price || 0).toLocaleString("en-IN")}
          </span>
          {normalizedProduct.mrp && normalizedProduct.mrp > normalizedProduct.price && (
            <span className="pb-0.5 text-xs text-slate-400 line-through">
              ₹{Number(normalizedProduct.mrp).toLocaleString("en-IN")}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${
            isOutOfStock
              ? "cursor-not-allowed bg-slate-100 text-slate-400"
              : inCart
                ? "border border-brand-200 bg-brand-50 text-brand-800 hover:bg-brand-100"
                : "bg-slate-950 text-white hover:bg-brand-800"
          }`}
        >
          {isOutOfStock ? (
            "Out of Stock"
          ) : inCart ? (
            <>
              <CheckCircle className="h-4 w-4" />
              In Cart
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4" />
              Add to Cart
            </>
          )}
        </button>
      </div>
    </Link>
  );
}
