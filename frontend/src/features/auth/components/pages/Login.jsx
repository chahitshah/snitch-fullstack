import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hook/useAuth.js";

export default function Login() {
  const { handleLogin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submitLogin(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const trimmedIdentifier = identifier.trim();
    const credentials = trimmedIdentifier.includes("@")
      ? { email: trimmedIdentifier, contact: "", password }
      : { email: "", contact: trimmedIdentifier, password };

    try {
      const user = await handleLogin(credentials);
      const pendingAction = location.state?.pendingAction;
      const returnPath = location.state?.from;
      if (pendingAction?.type === "cart" || pendingAction?.type === "buy") {
        navigate(returnPath || `/products/${pendingAction.productId}`, {
          replace: true,
          state: {
            notice: pendingAction.type === "buy" ? "Sign in successful. You can continue your purchase." : "Sign in successful. You can add this item to your cart.",
            pendingAction,
          },
        });
      } else {
        navigate(location.state?.from || "/products/all", { replace: true });
      }
    } catch (requestError) {
      const responseData = requestError.response?.data;
      setError(
        responseData?.errors?.[0]?.msg ??
          responseData?.message ??
          "We couldn't sign you in. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center overflow-y-auto bg-[#f5f5f1] p-4 [background-image:radial-gradient(ellipse_at_12%_18%,rgb(218_226_211_/_54%),transparent_32%),radial-gradient(ellipse_at_91%_86%,rgb(232_222_205_/_46%),transparent_30%)]">
      <section className="w-full max-w-[420px] rounded-[20px] border border-[#e2e4dc] bg-white/95 px-6 py-6 shadow-[0_24px_70px_rgb(34_43_34_/_8%)] sm:px-8" aria-labelledby="login-title">
        <Link className="inline-flex items-center gap-2 text-[17px] font-bold tracking-[-0.8px] text-[#20231f] no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#708876]" to="/" aria-label="Snitch home">
          <span className="grid size-[26px] place-items-center rounded-[9px] bg-[#314d3b] font-serif text-[19px] leading-none text-white" aria-hidden="true">s</span>
          <span>snitch</span>
        </Link>

        <div className="my-5">
          <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[1.15px] text-[#718071]">Good to have you back</p>
          <h1 className="m-0 text-[28px] font-semibold tracking-[-1.25px] leading-tight text-[#20231f]" id="login-title">Welcome back</h1>
          <p className="mt-1 text-sm leading-relaxed text-[#777b74]">Sign in to pick up where you left off.</p>
        </div>

        {location.state?.registered && (
          <p className="mb-4 rounded-lg bg-[#f1f6ef] px-3 py-2.5 text-xs leading-relaxed text-[#36583c]" role="status">
            Your account is ready. Sign in to continue.
          </p>
        )}

        <form className="grid gap-3" onSubmit={submitLogin}>
          <label className="grid gap-1.5 text-xs font-semibold text-[#3c403b]">
            <span>Email or contact number</span>
            <input
              className="h-[42px] w-full rounded-[9px] border border-[#e4e6df] bg-white px-3 text-[13px] font-normal text-[#20231f] outline-none transition placeholder:text-[#a4a8a0] focus:border-[#708876] focus:ring-[3px] focus:ring-[#4b7053]/10"
              autoComplete="username"
              onChange={(event) => setIdentifier(event.target.value)}
              placeholder="you@example.com or phone number"
              required
              type="text"
              value={identifier}
            />
          </label>

          <label className="grid gap-1.5 text-xs font-semibold text-[#3c403b]">
            <span>Password</span>
            <input
              className="h-[42px] w-full rounded-[9px] border border-[#e4e6df] bg-white px-3 text-[13px] font-normal text-[#20231f] outline-none transition placeholder:text-[#a4a8a0] focus:border-[#708876] focus:ring-[3px] focus:ring-[#4b7053]/10"
              autoComplete="current-password"
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Your password"
              required
              type="password"
              value={password}
            />
          </label>

          <div className="-mt-1 text-right">
            <Link className="text-xs font-semibold text-[#314d3b] no-underline hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#708876]" to="/forgot-password">Forgot password?</Link>
          </div>

          {error && <p className="text-xs leading-relaxed text-[#a23c36]" role="alert">{error}</p>}
          <button className="mt-0.5 min-h-[43px] rounded-[9px] bg-[#314d3b] text-[13px] font-semibold text-white transition hover:bg-[#263d2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#708876] disabled:cursor-wait disabled:opacity-70" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Signing in…" : "Sign in"}
          </button>
        </form>

        {location.state?.passwordReset && (
          <p className="mt-3 rounded-lg bg-[#f1f6ef] px-3 py-2.5 text-xs leading-relaxed text-[#36583c]" role="status">
            Your password has been updated. Sign in with your new password.
          </p>
        )}

        <div className="my-3 flex items-center gap-3 text-[11px] uppercase text-[#969b93]" aria-hidden="true"><span className="h-px flex-1 bg-[#e7e9e3]" /><span>or</span><span className="h-px flex-1 bg-[#e7e9e3]" /></div>
        <a className="flex min-h-10 items-center justify-center rounded-[9px] transition hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#708876]" href="/api/auth/google">
          <img
            className="h-10 w-[180px] object-contain"
            alt="Sign in with Google"
            src="/google-assets/Android%20+%20Web/PNG%20@1x/Light/Theme=Light,%20Show%20text=Yes,%20Shape=Square,%20Platform=Android+Web.png"
          />
        </a>

        <p className="mt-3.5 text-center text-xs text-[#777b74]">
          New to Snitch? <Link className="font-bold text-[#314d3b] no-underline hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#708876]" to="/register">Create an account</Link>
        </p>
      </section>
    </main>
  );
}
