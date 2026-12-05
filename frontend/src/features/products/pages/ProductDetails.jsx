import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import Navbar from "../../../components/Navbar.jsx";
import { useProduct } from "../hook/useProduct.js";

const locales = { INR: "en-IN", USD: "en-US", EUR: "de-DE", GBP: "en-GB", JPY: "ja-JP" };

function formatPrice(price, currency = "INR") {
  try {
    return new Intl.NumberFormat(locales[currency] || "en-IN", { style: "currency", currency, maximumFractionDigits: currency === "JPY" ? 0 : 2 }).format(Number(price));
  } catch {
    return `${currency} ${price}`;
  }
}

function imageUrl(image) {
  return typeof image === "string" ? image : image?.url;
}

export default function ProductDetails() {
  const { productId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { handleGetProductByID } = useProduct();
  const selectedProduct = useSelector((state) => state.products.selectedProduct);
  const product = selectedProduct && String(selectedProduct._id || selectedProduct.id) === String(productId)
    ? selectedProduct
    : null;
  const user = useSelector((state) => state.auth.user);
  const isSeller = user?.role === "seller";
  const isOwnProduct = isSeller && String(product?.seller?._id || product?.seller?.id || product?.seller) === String(user?._id || user?.id);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [notice, setNotice] = useState("");
  const [resumeAction, setResumeAction] = useState(null);

  useEffect(() => {
    if (location.state?.notice) {
      setNotice(location.state.notice);
      if (location.state.pendingAction) setResumeAction(location.state.pendingAction);
    }
  }, [location.state]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setSelectedImage(0);
    handleGetProductByID(productId)
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || "We couldn't load this product. Please try again.");
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [handleGetProductByID, productId]);

  const images = useMemo(() => (product?.images || []).map(imageUrl).filter(Boolean), [product]);
  const inStock = Number(product?.stock) > 0;

  function continueAction(action) {
    if (!user) {
      navigate("/login", {
        state: {
          from: location.pathname,
          pendingAction: { type: action, productId, quantity },
        },
      });
      return;
    }
    setResumeAction({ type: action, quantity });
    setNotice(action === "buy" ? "You’re signed in and ready to continue with this purchase." : "You’re signed in and this item is ready to add to your cart.");
  }

  function resumePurchaseAction() {
    if (!resumeAction) return;
    continueAction(resumeAction.type);
    setResumeAction(null);
  }

  if (loading) {
    return <div className="min-h-dvh bg-[#f5f5f1]"><Navbar /><main className="mx-auto max-w-6xl px-4 py-10 sm:px-6"><div className="grid animate-pulse gap-8 lg:grid-cols-2"><div className="aspect-square rounded-3xl bg-[#e8ebe4]" /><div className="space-y-5 py-4"><div className="h-4 w-28 rounded bg-[#e8ebe4]" /><div className="h-10 w-3/4 rounded bg-[#e8ebe4]" /><div className="h-5 w-1/3 rounded bg-[#e8ebe4]" /><div className="h-28 rounded bg-[#e8ebe4]" /></div></div></main></div>;
  }

  if (error || !product) {
    return <div className="min-h-dvh bg-[#f5f5f1]"><Navbar /><main className="mx-auto max-w-3xl px-4 py-16 text-center"><p className="text-sm text-[#a23c36]" role="alert">{error || "Product not found."}</p><Link className="mt-5 inline-flex rounded-xl bg-[#314d3b] px-5 py-3 text-sm font-semibold text-white" to="/products/all">Back to products</Link></main></div>;
  }

  return (
    <div className="min-h-dvh bg-[#f5f5f1]">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-4 pb-24 pt-5 sm:px-6 sm:pb-14 sm:pt-8 lg:px-8">
        <Link className="inline-flex items-center gap-2 text-sm font-medium text-[#526653] hover:text-[#263d2e]" to="/products/all"><span aria-hidden="true">←</span> All products</Link>
        {notice && <p className="mt-5 rounded-xl border border-[#d7e3d4] bg-[#f1f6ef] px-4 py-3 text-sm text-[#36583c]" role="status">{notice}</p>}
        <div className="mt-5 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)] lg:items-start lg:gap-10">
          <section className="min-w-0" aria-label="Product images">
            <div className="overflow-hidden rounded-2xl border border-[#e4e6df] bg-white sm:rounded-3xl">
              {images[selectedImage] ? <img className="aspect-[4/3] max-h-[72vh] w-full bg-[#f0f2ec] object-contain sm:aspect-square sm:object-cover" src={images[selectedImage]} alt={product.title} /> : <div className="grid aspect-[4/3] place-items-center text-sm text-[#9aa397] sm:aspect-square">No product image</div>}
            </div>
            {images.length > 1 && <div className="mt-3 flex gap-3 overflow-x-auto pb-2">{images.map((image, index) => <button aria-label={`View image ${index + 1}`} aria-pressed={selectedImage === index} className={`w-[68px] shrink-0 overflow-hidden rounded-xl border-2 bg-white sm:w-20 ${selectedImage === index ? "border-[#58745e]" : "border-transparent"}`} key={`${image}-${index}`} onClick={() => setSelectedImage(index)} type="button"><img className="aspect-square w-full object-cover" src={image} alt="" /></button>)}</div>}
          </section>
          <section className="min-w-0 rounded-2xl border border-[#e4e6df] bg-white p-5 shadow-[0_2px_12px_rgb(34_43_34_/_4%)] sm:rounded-3xl sm:p-8 lg:sticky lg:top-6">
            <p className="text-xs font-bold uppercase tracking-[1.3px] text-[#718071]">Snitch marketplace</p>
            <h1 className="mt-3 break-words text-3xl font-semibold tracking-[-1.2px] text-[#20231f] sm:text-4xl">{product.title}</h1>
            <p className="mt-4 text-2xl font-semibold text-[#314d3b]">{formatPrice(product.price, product.currency)}</p>
            <p className={`mt-4 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${inStock ? "bg-[#edf4eb] text-[#36583c]" : "bg-[#fff0ed] text-[#a23c36]"}`}>{inStock ? `${product.stock} available` : "Sold out"}</p>
            <div className="my-6 border-t border-[#edf0e9]" />
            <h2 className="text-sm font-semibold text-[#20231f]">Description</h2>
            <p className="mt-2 break-words whitespace-pre-line text-sm leading-6 text-[#666d64]">{product.description || "No description provided."}</p>
            <p className="mt-5 text-sm text-[#777b74]">Sold by <span className="font-semibold text-[#3c403b]">{product.seller?.fullname || "Snitch seller"}</span></p>
            {!isSeller && <div className="mt-7 flex items-end gap-3">
              <label className="grid gap-1.5 text-xs font-semibold text-[#3c403b]">Quantity
                <input className="h-12 w-20 rounded-xl border border-[#e1e4dc] px-3 text-sm outline-none focus:border-[#708876] focus:ring-4 focus:ring-[#4b7053]/10" max={Math.max(1, Number(product.stock))} min="1" onChange={(event) => setQuantity(Math.max(1, Math.min(Number(product.stock) || 1, Number(event.target.value) || 1)))} type="number" value={quantity} />
              </label>
              <span className="pb-3 text-xs text-[#777b74]">{formatPrice(Number(product.price) * quantity, product.currency)} total</span>
            </div>}
            {!isSeller && <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {resumeAction ? (
                <button className="min-h-12 rounded-xl bg-[#314d3b] px-4 text-sm font-semibold text-white transition hover:bg-[#263d2e] sm:col-span-2" onClick={resumePurchaseAction} type="button">{resumeAction.type === "buy" ? "Continue to buy" : "Continue adding to cart"}</button>
              ) : <>
                <button className="min-h-12 rounded-xl border border-[#314d3b] px-4 text-sm font-semibold text-[#314d3b] transition hover:bg-[#f1f6ef] disabled:cursor-not-allowed disabled:opacity-50" disabled={!inStock} onClick={() => continueAction("cart")} type="button">Add to cart</button>
                <button className="min-h-12 rounded-xl bg-[#314d3b] px-4 text-sm font-semibold text-white transition hover:bg-[#263d2e] disabled:cursor-not-allowed disabled:opacity-50" disabled={!inStock} onClick={() => continueAction("buy")} type="button">Buy now</button>
              </>}
            </div>}
            {isSeller ? (
              <div className="mt-7 rounded-xl border border-[#dfe7dc] bg-[#f4f7f2] p-4">
                <p className="text-sm font-semibold text-[#314d3b]">{isOwnProduct ? "Your listing" : "Seller view"}</p>
                <p className="mt-1 text-xs leading-5 text-[#667064]">{isOwnProduct ? "This is one of your products. Buyer purchase controls are hidden in seller view." : "Seller accounts can browse product details, but purchase actions are available to buyer accounts."}</p>
              </div>
            ) : !user ? <p className="mt-3 text-center text-xs text-[#777b74]">Sign in as a buyer to buy or add this item to your cart.</p> : null}
          </section>
        </div>
      </main>
      {!isSeller && <div className="fixed inset-x-0 bottom-0 z-10 border-t border-[#e4e6df] bg-white/95 p-3 shadow-[0_-8px_24px_rgb(34_43_34_/_8%)] backdrop-blur sm:hidden">
        <div className="mx-auto flex max-w-7xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-[#777b74]">{product.title}</p>
            <p className="text-sm font-semibold text-[#314d3b]">{formatPrice(product.price, product.currency)}</p>
          </div>
          <button className="min-h-11 rounded-xl border border-[#314d3b] px-3 text-xs font-semibold text-[#314d3b] disabled:opacity-50" disabled={!inStock} onClick={() => continueAction("cart")} type="button">Add to cart</button>
          <button className="min-h-11 rounded-xl bg-[#314d3b] px-4 text-xs font-semibold text-white disabled:opacity-50" disabled={!inStock} onClick={() => continueAction("buy")} type="button">Buy now</button>
        </div>
      </div>}
    </div>
  );
}
