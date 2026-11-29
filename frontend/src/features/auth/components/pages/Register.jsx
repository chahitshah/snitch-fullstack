import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hook/useAuth.js";

export default function Register() {
  const { handleRegister } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullname: "",
    email: "",
    contact: "",
    password: "",
    isSeller: false,
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submitRegistration(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await handleRegister(form);
      navigate("/welcome", { replace: true });
    } catch (requestError) {
      const responseData = requestError.response?.data;
      setError(
        responseData?.errors?.[0]?.msg ??
          responseData?.message ??
          "We couldn't create your account. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center overflow-y-auto bg-[#f5f5f1] p-4 [background-image:radial-gradient(ellipse_at_12%_18%,rgb(218_226_211_/_54%),transparent_32%),radial-gradient(ellipse_at_91%_86%,rgb(232_222_205_/_46%),transparent_30%)]">
      <section className="w-full max-w-[430px] rounded-[20px] border border-[#e2e4dc] bg-white/95 px-6 py-5 shadow-[0_24px_70px_rgb(34_43_34_/_8%)] sm:px-[30px]" aria-labelledby="register-title">
        <Link className="inline-flex items-center gap-2 text-[17px] font-bold tracking-[-0.8px] text-[#20231f] no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#708876]" to="/" aria-label="Snitch home">
          <span className="grid size-[26px] place-items-center rounded-[9px] bg-[#314d3b] font-serif text-[19px] leading-none text-white" aria-hidden="true">s</span>
          <span>snitch</span>
        </Link>

        <div className="my-3">
          <p className="mb-1 text-[11px] font-bold uppercase tracking-[1.15px] text-[#718071]">A better way to shop</p>
          <h1 className="m-0 text-[26px] font-semibold tracking-[-1.25px] leading-tight text-[#20231f]" id="register-title">Create your account</h1>
          <p className="mt-1 text-[13px] leading-relaxed text-[#777b74]">
            Join Snitch and find your next favorite thing.
          </p>
        </div>

        <form className="grid gap-2" onSubmit={submitRegistration}>
          <label className="grid gap-1 text-[11px] font-semibold text-[#3c403b]">
            <span>Full name</span>
            <input
              className="h-[38px] w-full rounded-[9px] border border-[#e4e6df] bg-white px-3 text-[13px] font-normal text-[#20231f] outline-none transition placeholder:text-[#a4a8a0] focus:border-[#708876] focus:ring-[3px] focus:ring-[#4b7053]/10"
              autoComplete="name"
              name="fullname"
              onChange={updateField}
              placeholder="Your name"
              required
              value={form.fullname}
            />
          </label>

          <label className="grid gap-1 text-[11px] font-semibold text-[#3c403b]">
            <span>Email address</span>
            <input
              className="h-[38px] w-full rounded-[9px] border border-[#e4e6df] bg-white px-3 text-[13px] font-normal text-[#20231f] outline-none transition placeholder:text-[#a4a8a0] focus:border-[#708876] focus:ring-[3px] focus:ring-[#4b7053]/10"
              autoComplete="email"
              name="email"
              onChange={updateField}
              placeholder="you@example.com"
              required
              type="email"
              value={form.email}
            />
          </label>

          <label className="grid gap-1 text-[11px] font-semibold text-[#3c403b]">
            <span>Contact number</span>
            <input
              className="h-[38px] w-full rounded-[9px] border border-[#e4e6df] bg-white px-3 text-[13px] font-normal text-[#20231f] outline-none transition placeholder:text-[#a4a8a0] focus:border-[#708876] focus:ring-[3px] focus:ring-[#4b7053]/10"
              autoComplete="tel"
              name="contact"
              onChange={updateField}
              placeholder="Your phone number"
              required
              type="tel"
              value={form.contact}
            />
          </label>

          <label className="grid gap-1 text-[11px] font-semibold text-[#3c403b]">
            <span>Password</span>
            <input
              className="h-[38px] w-full rounded-[9px] border border-[#e4e6df] bg-white px-3 text-[13px] font-normal text-[#20231f] outline-none transition placeholder:text-[#a4a8a0] focus:border-[#708876] focus:ring-[3px] focus:ring-[#4b7053]/10"
              autoComplete="new-password"
              minLength={6}
              name="password"
              onChange={updateField}
              placeholder="At least 6 characters"
              required
              type="password"
              value={form.password}
            />
          </label>

          <fieldset className="grid grid-cols-2 gap-2 border-0 p-0">
            <legend className="mb-1 w-full text-[11px] font-semibold text-[#3c403b]">I want to</legend>
            <label className={`flex min-h-[34px] cursor-pointer items-center gap-2 rounded-[9px] border px-3 text-[13px] transition ${!form.isSeller ? "border-[#819282] bg-[#f4f7f2] text-[#304b38]" : "border-[#e4e6df] text-[#555a53]"}`}>
              <input
                className="size-[15px] accent-[#314d3b]"
                checked={!form.isSeller}
                name="accountType"
                onChange={() => setForm((current) => ({ ...current, isSeller: false }))}
                type="radio"
              />
              <span>Shop</span>
            </label>
            <label className={`flex min-h-[34px] cursor-pointer items-center gap-2 rounded-[9px] border px-3 text-[13px] transition ${form.isSeller ? "border-[#819282] bg-[#f4f7f2] text-[#304b38]" : "border-[#e4e6df] text-[#555a53]"}`}>
              <input
                className="size-[15px] accent-[#314d3b]"
                checked={form.isSeller}
                name="accountType"
                onChange={() => setForm((current) => ({ ...current, isSeller: true }))}
                type="radio"
              />
              <span>Sell</span>
            </label>
          </fieldset>

          {error && <p className="text-xs leading-relaxed text-[#a23c36]" role="alert">{error}</p>}

          <button className="min-h-10 rounded-[9px] bg-[#314d3b] text-[13px] font-semibold text-white transition hover:bg-[#263d2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#708876] disabled:cursor-wait disabled:opacity-70" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Creating account…" : "Create account"}
          </button>
        </form>

        <div className="my-2 flex items-center gap-3 text-[11px] uppercase text-[#969b93]" aria-hidden="true"><span className="h-px flex-1 bg-[#e7e9e3]" /><span>or</span><span className="h-px flex-1 bg-[#e7e9e3]" /></div>
        <a className="flex min-h-10 items-center justify-center rounded-[9px] transition hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#708876]" href="/api/auth/google">
          <img
            className="h-10 w-[180px] object-contain"
            alt="Sign in with Google"
            src="/google-assets/Android%20+%20Web/PNG%20@1x/Light/Theme=Light,%20Show%20text=Yes,%20Shape=Square,%20Platform=Android+Web.png"
          />
        </a>

        <p className="mt-2 text-center text-xs text-[#777b74]">
          Already have an account? <Link className="font-bold text-[#314d3b] no-underline hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#708876]" to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
}
