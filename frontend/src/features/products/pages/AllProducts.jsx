import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import Navbar from "../../../components/Navbar.jsx";
import { useProduct } from "../hook/useProduct.js";

const currencyLocales = { INR: "en-IN", USD: "en-US", EUR: "de-DE", GBP: "en-GB", JPY: "ja-JP" };

function formatPrice(price, currency) {
  try {
    return new Intl.NumberFormat(currencyLocales[currency] || "en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: currency === "JPY" ? 0 : 2,
    }).format(Number(price));
  } catch {
    return `${currency || "INR"} ${price}`;
  }
}

function getProductImage(product) {
  const firstImage = product.images?.[0];
  return typeof firstImage === "string" ? firstImage : firstImage?.url;
}

function ProductCard({ product }) {
  const image = getProductImage(product);
  const inStock = Number(product.stock) > 0;

  return (
    <article className="group overflow-hidden rounded-2xl border border-[#e4e6df] bg-white shadow-[0_2px_12px_rgb(34_43_34_/_4%)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_14px_32px_rgb(34_43_34_/_10%)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#f0f2ec]">
        {image ? (
          <img
            alt={product.title || "Product"}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            loading="lazy"
            src={image}
          />
        ) : (
          <div className="grid h-full place-items-center text-[#9aa397]">
            <svg aria-hidden="true" className="size-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.2">
              <path strokeLinecap="round" strokeLinejoin="round" d="m3 16 5-5 4 4 3-3 6 6M5 20h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2Zm5-10h.01" />
            </svg>
          </div>
        )}
        <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-[11px] font-semibold ${inStock ? "bg-white/95 text-[#36583c]" : "bg-white/95 text-[#a23c36]"}`}>
          {inStock ? "In stock" : "Sold out"}
        </span>
      </div>
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="line-clamp-1 text-base font-semibold tracking-[-0.3px] text-[#20231f]">{product.title || "Untitled product"}</h2>
          <span className="shrink-0 text-sm font-semibold text-[#314d3b]">{formatPrice(product.price, product.currency)}</span>
        </div>
        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-[#777b74]">{product.description || "No description provided."}</p>
        <div className="mt-4 flex items-center justify-between border-t border-[#edf0e9] pt-3 text-xs text-[#777b74]">
          <span className="truncate">{product.seller?.fullname ? `By ${product.seller.fullname}` : "Snitch marketplace"}</span>
          <span className="shrink-0">{inStock ? `${product.stock} available` : "Currently unavailable"}</span>
        </div>
      </div>
    </article>
  );
}

function ProductSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#e4e6df] bg-white">
      <div className="aspect-[4/3] animate-pulse bg-[#ecefe8]" />
      <div className="space-y-3 p-5">
        <div className="h-4 w-2/3 animate-pulse rounded bg-[#ecefe8]" />
        <div className="h-3 w-full animate-pulse rounded bg-[#f0f2ec]" />
        <div className="h-3 w-4/5 animate-pulse rounded bg-[#f0f2ec]" />
      </div>
    </div>
  );
}

export default function AllProducts() {
  const { handleGetAllProducts } = useProduct();
  const location = useLocation();
  const products = useSelector((state) => state.products.products);
  const user = useSelector((state) => state.auth.user);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadProducts() {
    setIsLoading(true);
    setError("");
    try {
      await handleGetAllProducts();
    } catch {
      setError("We couldn't load the products right now. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
    // Load once when the catalog opens; Redux keeps the fetched products available to the rest of the app.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    const filtered = products.filter((product) =>
      `${product.title || ""} ${product.description || ""} ${product.seller?.fullname || ""}`.toLocaleLowerCase().includes(query),
    );

    if (sort === "price-low") return [...filtered].sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === "price-high") return [...filtered].sort((a, b) => Number(b.price) - Number(a.price));
    if (sort === "name") return [...filtered].sort((a, b) => (a.title || "").localeCompare(b.title || ""));
    return filtered;
  }, [products, search, sort]);

  return (
    <div className="min-h-dvh bg-[#f5f5f1]">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 pb-14 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <section className="relative overflow-hidden rounded-3xl bg-[#314d3b] px-6 py-8 text-white sm:px-10 sm:py-10">
          <div className="pointer-events-none absolute -right-16 -top-28 size-80 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-2 -top-16 size-52 rounded-full border border-white/10" />
          <div className="relative max-w-2xl">
            {user?.role === "seller" ? (
              <>
                <p className="mb-3 text-sm font-medium text-white/85">Welcome back, {user.fullname || "seller"}</p>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-[1.6px] text-[#c5d3c3]">Seller dashboard</p>
                <h1 className="text-3xl font-semibold tracking-[-1.4px] sm:text-4xl">Your store at a glance.</h1>
                <p className="mt-3 max-w-xl text-sm leading-6 text-white/75 sm:text-base">Manage your listings and see what shoppers can discover across the Snitch marketplace.</p>
              </>
            ) : (
              <>
                {user?.fullname && <p className="mb-3 text-sm font-medium text-white/85">Welcome, {user.fullname}</p>}
                <p className="mb-2 text-[11px] font-bold uppercase tracking-[1.6px] text-[#c5d3c3]">Snitch marketplace</p>
                <h1 className="text-3xl font-semibold tracking-[-1.4px] sm:text-4xl">Find your next favourite.</h1>
                <p className="mt-3 max-w-xl text-sm leading-6 text-white/75 sm:text-base">Explore products from independent sellers, made to bring a little more joy to your everyday.</p>
              </>
            )}
          </div>
          <div aria-hidden="true" className="absolute bottom-8 right-12 hidden size-24 rotate-12 place-items-center rounded-3xl border border-white/20 bg-white/5 text-4xl text-white/70 lg:grid">✳</div>
        </section>

        <section className="mt-8" aria-labelledby="catalog-heading">
          {location.state?.notice && (
            <p className="mb-5 rounded-xl border border-[#d7e3d4] bg-[#f1f6ef] px-4 py-3 text-sm font-medium text-[#36583c]" role="status">
              {location.state.notice}
            </p>
          )}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[1.2px] text-[#718071]">The collection</p>
                <h2 className="mt-1 text-2xl font-semibold tracking-[-0.8px] text-[#20231f]" id="catalog-heading">All products</h2>
                <p className="mt-1 text-sm text-[#777b74]" aria-live="polite">
                  {isLoading ? "Finding the collection…" : `${visibleProducts.length} ${visibleProducts.length === 1 ? "piece" : "pieces"} to explore`}
                </p>
              </div>
              {user?.role === "seller" && (
                <Link className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#314d3b] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#263d2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#708876]" to="/products/create">
                  <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" d="M12 5v14M5 12h14" /></svg>
                  Add a product
                </Link>
              )}
            </div>
            <div className="flex flex-col gap-3 sm:w-auto sm:flex-row">
              <label className="relative block sm:w-64">
                <span className="sr-only">Search products</span>
                <svg aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-[#858c82]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="10.8" cy="10.8" r="6.8" /><path strokeLinecap="round" d="m16 16 4.5 4.5" />
                </svg>
                <input className="min-h-11 w-full rounded-xl border border-[#e1e4dc] bg-white pl-10 pr-4 text-sm text-[#20231f] outline-none placeholder:text-[#a4a8a0] focus:border-[#708876] focus:ring-4 focus:ring-[#4b7053]/10" onChange={(event) => setSearch(event.target.value)} placeholder="Search products" type="search" value={search} />
              </label>
              <label className="flex min-h-11 items-center gap-2 rounded-xl border border-[#e1e4dc] bg-white px-3.5 text-sm text-[#777b74]">
                <span className="shrink-0">Sort by</span>
                <select aria-label="Sort products" className="min-w-0 flex-1 cursor-pointer bg-transparent font-medium text-[#3c403b] outline-none" onChange={(event) => setSort(event.target.value)} value={sort}>
                  <option value="featured">Featured</option>
                  <option value="price-low">Price: low to high</option>
                  <option value="price-high">Price: high to low</option>
                  <option value="name">Name</option>
                </select>
              </label>
            </div>
          </div>

          {error && (
            <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-[#ead4d0] bg-[#fff8f6] p-5 sm:flex-row sm:items-center" role="alert">
              <p className="text-sm text-[#8f3933]">{error}</p>
              <button className="rounded-lg border border-[#d9aaa4] px-4 py-2 text-sm font-semibold text-[#8f3933] transition hover:bg-[#fff0ed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a23c36]" onClick={loadProducts} type="button">Try again</button>
            </div>
          )}

          {isLoading ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }, (_, index) => <ProductSkeleton key={index} />)}
            </div>
          ) : !error && visibleProducts.length > 0 ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visibleProducts.map((product, index) => <ProductCard key={product._id || product.id || `${product.title}-${index}`} product={product} />)}
            </div>
          ) : !error ? (
            <div className="mt-6 rounded-2xl border border-dashed border-[#d9ded5] bg-white px-6 py-16 text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-[#f0f3ed] text-[#58745e]">
                <svg aria-hidden="true" className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6"><path strokeLinecap="round" strokeLinejoin="round" d="m3 16 5-5 4 4 3-3 6 6M5 20h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2Z" /></svg>
              </span>
              <h3 className="mt-4 text-lg font-semibold text-[#20231f]">{search ? "No matches found" : "The shelves are waiting"}</h3>
              <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-[#777b74]">{search ? "Try another search or clear your query to see all products." : "There aren’t any products here yet. Check back soon for something lovely."}</p>
              {search ? (
                <button className="mt-4 text-sm font-semibold text-[#36583c] underline decoration-[#c2d0c0] underline-offset-4 hover:text-[#263d2e]" onClick={() => setSearch("")} type="button">Clear search</button>
              ) : user?.role === "seller" ? (
                <Link className="mt-4 inline-flex rounded-xl bg-[#314d3b] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#263d2e]" to="/products/create">Visit seller studio</Link>
              ) : null}
            </div>
          ) : null}
        </section>
      </main>
    </div>
  );
}
