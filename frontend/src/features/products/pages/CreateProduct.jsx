import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useProduct } from "../hook/useProduct.js";

const initialForm = {
  title: "",
  description: "",
  price: "",
  currency: "INR",
  stock: "0",
};

const inputClassName =
  "mt-2 block min-h-12 w-full rounded-xl border border-[#e4e6df] bg-white px-4 py-3 text-sm text-[#20231f] outline-none transition placeholder:text-[#a4a8a0] focus:border-[#708876] focus:ring-4 focus:ring-[#4b7053]/10";

function getErrorMessage(error) {
  const responseData = error.response?.data;
  return (
    responseData?.errors?.[0]?.msg ??
    responseData?.message ??
    "We couldn't create your product. Please try again."
  );
}

export default function CreateProduct() {
  const { handleCreateProduct } = useProduct();
  const [form, setForm] = useState(initialForm);
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedPreview, setSelectedPreview] = useState(null);

  useEffect(
    () => () => previews.forEach(({ url }) => URL.revokeObjectURL(url)),
    [previews],
  );

  useEffect(() => {
    if (!selectedPreview) return undefined;

    function closeOnEscape(event) {
      if (event.key === "Escape") setSelectedPreview(null);
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selectedPreview]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function selectImages(selectedImages, inputElement) {
    setError("");
    setSuccess("");
    setSelectedPreview(null);
    setIsDragging(false);

    if (selectedImages.length > 5) {
      setError("Choose up to 5 images.");
      setImages([]);
      setPreviews([]);
      if (inputElement) inputElement.value = "";
      return;
    }

    const invalidImage = selectedImages.find(
      (file) =>
        !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
        file.size > 5 * 1024 * 1024,
    );

    if (invalidImage) {
      setError("Images must be JPEG, PNG, or WebP and no larger than 5 MB each.");
      setImages([]);
      setPreviews([]);
      if (inputElement) inputElement.value = "";
      return;
    }

    setImages(selectedImages);
    setPreviews(
      selectedImages.map((file) => ({
        file,
        url: URL.createObjectURL(file),
      })),
    );
  }

  function updateImages(event) {
    const inputElement = event.currentTarget;
    selectImages(Array.from(inputElement.files ?? []), inputElement);
    inputElement.value = "";
  }

  function dropImages(event) {
    event.preventDefault();
    setIsDragging(false);
    selectImages(Array.from(event.dataTransfer.files ?? []));
  }

  async function submitProduct(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setError("");
    setSuccess("");

    if (images.length === 0) {
      setError("Add at least one product image.");
      return;
    }

    const formData = new FormData();
    Object.entries(form).forEach(([name, value]) => formData.append(name, value));
    images.forEach((image) => formData.append("images", image));

    setIsSubmitting(true);
    try {
      const response = await handleCreateProduct(formData);
      setSuccess(response.message ?? "Product created successfully.");
      setForm(initialForm);
      setImages([]);
      setPreviews([]);
      setSelectedPreview(null);
      formElement.reset();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-dvh bg-[#f5f5f1] px-4 py-4 sm:px-6 sm:py-6 lg:h-dvh lg:min-h-[680px] lg:overflow-hidden">
      <div className="mx-auto flex min-h-[calc(100dvh-2rem)] max-w-5xl flex-col lg:h-full lg:min-h-0">
        <header className="mb-5 flex shrink-0 items-center justify-between gap-4">
          <Link className="inline-flex items-center gap-2 font-bold tracking-[-0.8px] text-[#20231f] no-underline" to="/welcome" aria-label="Snitch home">
            <span className="grid size-8 place-items-center rounded-[10px] bg-[#314d3b] font-serif text-[21px] leading-none text-white" aria-hidden="true">s</span>
            <span className="text-xl">snitch</span>
          </Link>
          <Link className="text-sm font-semibold text-[#526653] underline-offset-4 hover:underline" to="/welcome">
            Back to home
          </Link>
        </header>

        <div className="mb-5 shrink-0">
          <p className="mb-1 text-[11px] font-bold uppercase tracking-[1.15px] text-[#718071]">Seller studio</p>
          <h1 className="m-0 text-2xl font-semibold tracking-[-1.2px] text-[#20231f] sm:text-3xl">Create a product</h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#777b74]">
            Add the details buyers need to discover and purchase your product.
          </p>
        </div>

        <form onSubmit={submitProduct} className="grid flex-1 content-start gap-4 lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section className="rounded-2xl border border-[#e4e6df] bg-white p-4 shadow-sm sm:p-6 lg:min-h-0" aria-labelledby="product-details-title">
            <h2 className="mb-4 text-base font-semibold text-[#20231f]" id="product-details-title">Product details</h2>
            <div className="grid gap-3">
              <label className="block text-sm font-semibold text-[#3c403b]">
                Product name
                <input
                  className={inputClassName}
                  maxLength={100}
                  minLength={5}
                  name="title"
                  onChange={updateField}
                  placeholder="e.g. Everyday cotton overshirt"
                  required
                  value={form.title}
                />
                <span className="mt-1.5 block text-xs font-normal text-[#777b74]">Use 5 to 100 characters.</span>
              </label>

              <label className="block text-sm font-semibold text-[#3c403b]">
                Description
                <textarea
                  className={`${inputClassName} min-h-24 resize-none`}
                  name="description"
                  onChange={updateField}
                  placeholder="Describe the materials, fit, features, and anything else buyers should know."
                  required
                  rows={5}
                  value={form.description}
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm font-semibold text-[#3c403b]">
                  Price
                  <div className="mt-2 flex rounded-xl border border-[#e4e6df] focus-within:border-[#708876] focus-within:ring-4 focus-within:ring-[#4b7053]/10">
                    <select
                      aria-label="Currency"
                      className="w-24 rounded-l-xl border-r border-[#e4e6df] bg-[#fafaf8] px-3 text-sm text-[#3c403b] outline-none"
                      name="currency"
                      onChange={updateField}
                      value={form.currency}
                    >
                      <option value="INR">INR</option>
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                      <option value="GBP">GBP</option>
                      <option value="JPY">JPY</option>
                    </select>
                    <input
                      className="min-h-12 min-w-0 flex-1 rounded-r-xl px-4 text-sm text-[#20231f] outline-none placeholder:text-[#a4a8a0]"
                      min="0.01"
                      name="price"
                      onChange={updateField}
                      placeholder="0.00"
                      required
                      step="0.01"
                      type="number"
                      value={form.price}
                    />
                  </div>
                </label>

                <label className="block text-sm font-semibold text-[#3c403b]">
                  Available stock
                  <input
                    className={inputClassName}
                    min="0"
                    name="stock"
                    onChange={updateField}
                    required
                    step="1"
                    type="number"
                    value={form.stock}
                  />
                </label>
              </div>
            </div>
          </section>

          <aside className="grid content-start gap-4 lg:min-h-0 lg:grid-rows-[minmax(0,1fr)_auto]">
            <section className="rounded-2xl border border-[#e4e6df] bg-white p-4 shadow-sm sm:p-5 lg:min-h-0" aria-labelledby="product-images-title">
              <h2 className="text-base font-semibold text-[#20231f]" id="product-images-title">Product images</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#777b74]">Upload up to 5 JPEG, PNG, or WebP images. 5 MB max per image.</p>
              <label
                className={`mt-3 flex min-h-20 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-2 text-center transition focus-within:ring-4 focus-within:ring-[#4b7053]/10 ${
                  isDragging
                    ? "border-[#314d3b] bg-[#e9eee7]"
                    : "border-[#b8c2b6] bg-[#fafbf8] hover:border-[#718071] hover:bg-[#f4f7f2]"
                }`}
                onDragEnter={(event) => {
                  event.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={(event) => {
                  event.preventDefault();
                  if (!event.currentTarget.contains(event.relatedTarget)) {
                    setIsDragging(false);
                  }
                }}
                onDragOver={(event) => {
                  event.preventDefault();
                  event.dataTransfer.dropEffect = "copy";
                }}
                onDrop={dropImages}
              >
                <span className="mb-1 grid size-8 place-items-center rounded-full bg-[#e9eee7] text-lg text-[#314d3b]" aria-hidden="true">+</span>
                <span className="text-sm font-semibold text-[#314d3b]">Choose images or drag them here</span>
                <span className="mt-1 text-xs text-[#777b74]">JPEG, PNG, or WebP</span>
                <input
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  multiple
                  name="images"
                  onChange={updateImages}
                  type="file"
                />
              </label>

              {previews.length > 0 && (
                <ul className="mt-3 grid grid-cols-5 gap-1" aria-label="Selected image previews">
                  {previews.map(({ file, url }) => (
                    <li className="overflow-hidden rounded-lg border border-[#e4e6df]" key={`${file.name}-${file.lastModified}`}>
                      <button
                        aria-label={`View larger preview of ${file.name}`}
                        className="block w-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#708876]"
                        onClick={() => setSelectedPreview({ file, url })}
                        type="button"
                      >
                        <img className="aspect-square w-full object-cover" src={url} alt="" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-2xl border border-[#e4e6df] bg-white p-4 shadow-sm sm:p-5">
              <h2 className="text-base font-semibold text-[#20231f]">Ready to publish?</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#777b74]">Review your details before adding this item to your store.</p>

              {error && <p className="mt-4 rounded-lg bg-[#fff3f1] px-3 py-2.5 text-sm text-[#a23c36]" role="alert">{error}</p>}
              {success && <p className="mt-4 rounded-lg bg-[#f1f6ef] px-3 py-2.5 text-sm text-[#36583c]" role="status">{success}</p>}

              <button
                className="mt-5 min-h-12 w-full rounded-xl bg-[#314d3b] px-4 text-sm font-semibold text-white transition hover:bg-[#263d2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#708876] disabled:cursor-wait disabled:opacity-70"
                disabled={isSubmitting}
                type="submit"
              >
                {isSubmitting ? "Creating product…" : "Create product"}
              </button>
            </section>
          </aside>
        </form>
      </div>
      {selectedPreview && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-4"
          onClick={() => setSelectedPreview(null)}
          role="presentation"
        >
          <section
            aria-label={`Image preview: ${selectedPreview.file.name}`}
            aria-modal="true"
            className="relative flex max-h-full max-w-full flex-col items-center gap-3"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <button
              aria-label="Close image preview"
              autoFocus
              className="absolute -right-3 -top-3 z-10 grid size-9 place-items-center rounded-full bg-white text-xl text-[#20231f] shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              onClick={() => setSelectedPreview(null)}
              type="button"
            >
              ×
            </button>
            <img
              alt={selectedPreview.file.name}
              className="max-h-[80dvh] max-w-[90vw] rounded-xl object-contain shadow-2xl"
              src={selectedPreview.url}
            />
            <p className="m-0 max-w-[90vw] truncate text-sm text-white">{selectedPreview.file.name}</p>
          </section>
        </div>
      )}
    </main>
  );
}