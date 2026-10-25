import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Headphones,
  Menu,
  PackageCheck,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  X,
} from "lucide-react";
import { useProducts } from "../hooks/useProducts";
import ProductCard from "../components/ProductCard";

const CATEGORIES = [
  "All",
  "Connectors & Jointers",
  "HDMI Cables",
  "Power Supply",
  "POE & Switch",
  "Rack & Boxes",
  "Storage",
  "Home Electronics",
  "3+1 Wire",
  "LAN Wire",
  "USB Cables",
  "Mouse & Keyboard",
  "Tools",
];

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
      <div className="skeleton aspect-square rounded-xl" />
      <div className="mt-4 space-y-3">
        <div className="skeleton h-3 w-24 rounded-full" />
        <div className="skeleton h-5 w-4/5 rounded" />
        <div className="skeleton h-5 w-1/2 rounded" />
      </div>
    </div>
  );
}

export default function Home() {
  const { products, loading, error } = useProducts();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [mobileCategories, setMobileCategories] = useState(false);
  const [activeCategory, setActiveCategory] = useState(() => {
    const category = searchParams.get("category");
    return category && CATEGORIES.includes(category) ? category : "All";
  });

  useEffect(() => {
    const category = searchParams.get("category");
    setActiveCategory(category && CATEGORIES.includes(category) ? category : "All");
  }, [location.search, searchParams]);

  const categoryCount = useMemo(() => {
    const counts = {};
    products.forEach((product) => {
      counts[product.category] = (counts[product.category] || 0) + 1;
    });
    return counts;
  }, [products]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const inCategory = activeCategory === "All" || product.category === activeCategory;
      const matches = !query || [product.name, product.category, product.brand, product.description]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query));
      return inCategory && matches;
    });
  }, [activeCategory, products, search]);

  const featured = products.slice(0, 3);

  function selectCategory(category) {
    setActiveCategory(category);
    setMobileCategories(false);
    setSearchParams(category === "All" ? {} : { category });
  }

  function resetFilters() {
    setSearch("");
    selectCategory("All");
  }

  return (
    <div className="pb-12">
      <section className="border-b border-slate-200 bg-[#f8fcf8]">
        <div className="container-custom grid gap-3 py-3 lg:grid-cols-[220px_minmax(0,1fr)] lg:py-4">
          <aside className="hidden lg:block">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-brand-700">Shop by category</p>
            <nav className="max-h-[250px] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
              {CATEGORIES.map((category) => {
                const active = activeCategory === category;
                const count = category === "All" ? products.length : categoryCount[category] || 0;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => selectCategory(category)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium ${
                      active ? "bg-brand-800 text-white shadow-md shadow-brand-900/15" : "text-slate-600 hover:bg-brand-50 hover:text-brand-900"
                    }`}
                  >
                    <span className="truncate">{category}</span>
                    <span className={`ml-2 text-xs ${active ? "text-brand-100" : "text-slate-400"}`}>{count}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          <div className="min-w-0">
            <div className="relative overflow-hidden rounded-[22px] bg-[#0b3520] px-5 py-5 text-white shadow-[0_20px_50px_-30px_rgba(20,83,45,0.65)] sm:px-8 sm:py-6">
              <div className="absolute inset-0 opacity-50" style={{ backgroundImage: "radial-gradient(circle at 85% 18%, #bef264 0, transparent 20%), radial-gradient(circle at 60% 110%, #22c55e 0, transparent 35%)" }} />
              <div className="absolute -right-20 top-1/2 h-40 w-40 -translate-y-1/2 rounded-full border border-lime-200/20 bg-white/5" />
              <div className="absolute right-10 top-10 h-20 w-20 rounded-3xl border border-white/10 bg-white/5 rotate-12" />
              <div className="relative max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-lime-200/20 bg-lime-200/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-lime-100">
                  <Sparkles className="h-3.5 w-3.5" />
                  Green Home India
                </span>
                <h1 className="mt-3 text-balance text-2xl font-semibold leading-[1.08] sm:text-3xl lg:text-4xl">
                  Reliable gear for every connection.
                </h1>
                <p className="mt-2 max-w-xl text-sm leading-6 text-emerald-50/80">
                  CCTV accessories, networking essentials, power supplies, and everyday electronics—ready for home, shop, and site.
                </p>
                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <a href="#catalog" className="inline-flex items-center justify-center gap-2 rounded-xl bg-lime-300 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-lime-500/10 hover:bg-lime-200">
                    Explore catalog <ArrowRight className="h-4 w-4" />
                  </a>
                  <a href="tel:+919219730001" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
                    Talk to an expert
                  </a>
                </div>
              </div>
            </div>

            <div className="hidden">
              {[
                { icon: <ShieldCheck className="h-5 w-5" />, title: "Genuine stock", text: "Products checked before dispatch" },
                { icon: <Truck className="h-5 w-5" />, title: "Pan-India delivery", text: "Support for every order" },
                { icon: <Headphones className="h-5 w-5" />, title: "Direct support", text: "+91 9219730001" },
              ].map((item) => (
                <div key={item.title} className="flex items-center gap-3 bg-white px-4 py-4">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-800">{item.icon}</span>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{item.title}</p>
                    <p className="text-xs text-slate-500">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-custom mt-8 lg:hidden">
        <button type="button" onClick={() => setMobileCategories((open) => !open)} className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 shadow-sm">
          <span className="flex items-center gap-2"><Menu className="h-4 w-4 text-brand-700" /> Browse categories</span>
          <ChevronRight className={`h-4 w-4 transition-transform ${mobileCategories ? "rotate-90" : ""}`} />
        </button>
        {mobileCategories && (
          <div className="mt-2 grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
            {CATEGORIES.map((category) => (
              <button key={category} type="button" onClick={() => selectCategory(category)} className={`rounded-lg px-3 py-2 text-left text-xs font-medium ${activeCategory === category ? "bg-brand-800 text-white" : "bg-slate-50 text-slate-600"}`}>
                {category}
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="hidden">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">Popular right now</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Featured essentials</h2>
          </div>
          <a href="#catalog" className="hidden items-center gap-1 text-sm font-semibold text-brand-800 hover:text-brand-950 sm:inline-flex">View all <ChevronRight className="h-4 w-4" /></a>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {featured.map((product) => (
            <Link key={product.id} to={`/product/${product.id}`} className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition hover:-translate-y-1 hover:border-brand-200 hover:shadow-lg">
              <div className="grid h-20 w-20 shrink-0 place-items-center rounded-xl bg-brand-50 p-2"><img src={product.image} alt="" className="h-full w-full object-contain" /></div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900 group-hover:text-brand-800">{product.name}</p>
                <p className="mt-1 text-xs text-slate-500">{product.category}</p>
                <p className="mt-2 text-sm font-bold text-brand-800">₹{Number(product.price || 0).toLocaleString("en-IN")}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section id="catalog" className="container-custom mt-4 scroll-mt-28">
        <div className="rounded-[22px] border border-slate-200 bg-white p-4 shadow-[0_20px_60px_-38px_rgba(15,23,42,0.4)] sm:p-5">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">Product catalogue</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Find the right product, faster.</h2>
            </div>
            <div className="relative w-full lg:max-w-md">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} className="input-field border-slate-200 bg-slate-50 pl-12 pr-12" placeholder="Search products, brands or categories" />
              {search && <button type="button" onClick={() => setSearch("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700" aria-label="Clear search"><X className="h-4 w-4" /></button>}
            </div>
          </div>
          <div className="mt-6 flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {CATEGORIES.slice(0, 8).map((category) => (
              <button key={category} type="button" onClick={() => selectCategory(category)} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${activeCategory === category ? "bg-slate-950 text-white" : "bg-slate-100 text-slate-600 hover:bg-brand-50 hover:text-brand-800"}`}>
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between gap-4">
          <p className="text-sm text-slate-500"><span className="font-bold text-slate-900">{filtered.length}</span> products {activeCategory !== "All" && <>in <span className="font-semibold text-brand-800">{activeCategory}</span></>}</p>
          {(search || activeCategory !== "All") && <button type="button" onClick={resetFilters} className="text-sm font-semibold text-brand-800 hover:text-brand-950">Reset filters</button>}
        </div>

        {loading && <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{Array.from({ length: 8 }).map((_, index) => <SkeletonCard key={index} />)}</div>}
        {error && <div className="mt-6 rounded-2xl border border-red-100 bg-red-50 p-8 text-center"><p className="font-bold text-red-900">Products could not be loaded</p><p className="mt-2 text-sm text-red-700">{error}</p></div>}
        {!loading && !error && filtered.length === 0 && <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-12 text-center"><ShoppingBag className="mx-auto h-10 w-10 text-slate-300" /><p className="mt-4 font-bold text-slate-900">No products found</p><button type="button" onClick={resetFilters} className="btn-secondary mt-5">Reset filters</button></div>}
        {!loading && !error && filtered.length > 0 && <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{filtered.map((product) => <ProductCard key={product.id} product={product} />)}</div>}
      </section>

      <section className="container-custom mt-12">
        <div className="grid gap-5 rounded-[28px] bg-slate-950 px-6 py-8 text-white sm:px-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-lime-300">Need help choosing?</p><h2 className="mt-3 text-3xl font-bold tracking-tight">Talk to Green Home India before you order.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">Get help selecting compatible products for your installation, project, or replacement.</p></div>
          <div className="flex flex-col gap-3 sm:flex-row lg:justify-end"><a href="tel:+919219730001" className="inline-flex items-center justify-center gap-2 rounded-xl bg-lime-300 px-5 py-3 font-bold text-slate-950 hover:bg-lime-200">Call +91 9219730001</a><a href="mailto:greenhomeindia@zohomail.in" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-5 py-3 font-semibold text-white hover:bg-white/10">Email us</a></div>
        </div>
      </section>
    </div>
  );
}
