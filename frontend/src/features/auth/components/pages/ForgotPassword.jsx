import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { usePasswordReset } from "../../hook/usePasswordReset.js";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const { handleForgotPassword } = usePasswordReset();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    const normalizedEmail = email.trim().toLowerCase();

    try {
      await handleForgotPassword({ email: normalizedEmail });
      navigate("/verify-reset-otp", { state: { email: normalizedEmail } });
    } catch (requestError) {
      const responseData = requestError.response?.data;
      setError(
        responseData?.errors?.[0]?.msg ??
          responseData?.message ??
          requestError.message ??
          "We couldn't send a reset code. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center overflow-y-auto bg-[#f5f5f1] p-4 [background-image:radial-gradient(ellipse_at_12%_18%,rgb(218_226_211_/_54%),transparent_32%),radial-gradient(ellipse_at_91%_86%,rgb(232_222_205_/_46%),transparent_30%)]">
      <section className="w-full max-w-[420px] rounded-[20px] border border-[#e2e4dc] bg-white/95 px-6 py-6 shadow-[0_24px_70px_rgb(34_43_34_/_8%)] sm:px-8" aria-labelledby="forgot-password-title">
        <Link className="inline-flex items-center gap-2 text-[17px] font-bold tracking-[-0.8px] text-[#20231f] no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#708876]" to="/login" aria-label="Snitch home">
          <span className="grid size-[26px] place-items-center rounded-[9px] bg-[#314d3b] font-serif text-[19px] leading-none text-white" aria-hidden="true">s</span>
          <span>snitch</span>
        </Link>

        <div className="my-5">
          <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[1.15px] text-[#718071]">Account recovery</p>
          <h1 className="m-0 text-[28px] font-semibold leading-tight tracking-[-1.25px] text-[#20231f]" id="forgot-password-title">Forgot your password?</h1>
          <p className="mt-1 text-sm leading-relaxed text-[#777b74]">Enter the email linked to your account and we’ll send you a reset code.</p>
        </div>

        <form className="grid gap-3" onSubmit={submit}>
          <label className="grid gap-1.5 text-xs font-semibold text-[#3c403b]" htmlFor="reset-email">
            <span>Email address</span>
            <input
              className="h-[42px] w-full rounded-[9px] border border-[#e4e6df] bg-white px-3 text-[13px] font-normal text-[#20231f] outline-none transition placeholder:text-[#a4a8a0] focus:border-[#708876] focus:ring-[3px] focus:ring-[#4b7053]/10"
              autoComplete="email"
              id="reset-email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              type="email"
              value={email}
            />
          </label>

          {error && <p className="text-xs leading-relaxed text-[#a23c36]" role="alert">{error}</p>}
          <button className="mt-0.5 min-h-[43px] rounded-[9px] bg-[#314d3b] text-[13px] font-semibold text-white transition hover:bg-[#263d2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#708876] disabled:cursor-wait disabled:opacity-70" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Sending code…" : "Send reset code"}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-[#777b74]">
          Remembered it? <Link className="font-bold text-[#314d3b] no-underline hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#708876]" to="/login">Back to sign in</Link>
        </p>
      </section>
    </main>
  );
}
