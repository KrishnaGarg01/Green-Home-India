// ============================================================
// API utility - connects React frontend to Google Apps Script
// Set VITE_API_URL in .env after deploying your Apps Script
// ============================================================

const API_URL = import.meta.env.VITE_API_URL || "";

// Fallback: use local products JSON when no API URL is configured
const USE_LOCAL_DATA = !API_URL;

async function get(params = {}) {
  const url = new URL(API_URL);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  // No custom headers on GET: keeps it a "simple" request (no CORS preflight)
  const res = await fetch(url.toString());

  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function post(body = {}) {
  // Google Apps Script requires no-cors for POST in some cases,
  // but using the standard CORS-enabled web app deployment it works fine
  // text/plain avoids the CORS preflight that Apps Script cannot answer.
  // The script parses the JSON body itself.
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(body),
  });

  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// ---- Public API functions ----

export async function fetchProducts() {
  if (USE_LOCAL_DATA) {
    // During development or before API is set up, use local JSON
    const mod = await import("../data/products.json");
    return { success: true, products: mod.default };
  }

  return get({ action: "products" });
}

export async function fetchProduct(id) {
  if (USE_LOCAL_DATA) {
    const mod = await import("../data/products.json");
    const product = mod.default.find((p) => p.id === id);
    return product
      ? { success: true, product }
      : { success: false, error: "Not found" };
  }

  return get({ action: "product", id });
}

export async function placeOrder(orderData) {
  if (USE_LOCAL_DATA) {
    // Simulate order placement in local mode
    console.log("Order (local mode):", orderData);
    return {
      success: true,
      orderId: "GHI-" + Date.now(),
      message: "Order placed successfully! (Demo mode)",
    };
  }

  return post({ action: "order", ...orderData });
}
