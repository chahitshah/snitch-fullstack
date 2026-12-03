import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { resetPasswordAPI } from "../../services/auth.api.js";

export default function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email ?? "";
  const resetToken = location.state?.resetToken ?? "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!email || !resetToken) navigate("/forgot-password", { replace: true });
  }, [email, navigate, resetToken]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Your passwords don't match. Please check them and try again.");
      return;
    }

    setIsSubmitting(true);
    try {
      await resetPasswordAPI({ resetToken, newPassword: password });
      navigate("/login", {
        replace: true,
        state: { passwordReset: true },
      });
    } catch (requestError) {
      const responseData = requestError.response?.data;
      setError(responseData?.errors?.[0]?.msg ?? responseData?.message ?? "We couldn't reset your password. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!email || !resetToken) return null;

  return (
    <main className="grid min-h-screen place-items-center overflow-y-auto bg-[#f5f5f1] p-4 [background-image:radial-gradient(ellipse_at_12%_18%,rgb(218_226_211_/_54%),transparent_32%),radial-gradient(ellipse_at_91%_86%,rgb(232_222_205_/_46%),transparent_30%)]">
      <section className="w-full max-w-[420px] rounded-[20px] border border-[#e2e4dc] bg-white/95 px-6 py-6 shadow-[0_24px_70px_rgb(34_43_34_/_8%)] sm:px-8" aria-labelledby="reset-password-title">
        <Link className="inline-flex items-center gap-2 text-[17px] font-bold tracking-[-0.8px] text-[#20231f] no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#708876]" to="/login" aria-label="Snitch home">
          <span className="grid size-[26px] place-items-center rounded-[9px] bg-[#314d3b] font-serif text-[19px] leading-none text-white" aria-hidden="true">s</span>
          <span>snitch</span>
        </Link>

        <div className="my-5">
          <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[1.15px] text-[#718071]">Step 3 of 3</p>
          <h1 className="m-0 text-[28px] font-semibold leading-tight tracking-[-1.25px] text-[#20231f]" id="reset-password-title">Create a new password</h1>
          <p className="mt-1 text-sm leading-relaxed text-[#777b74]">Choose a strong password you haven’t used before.</p>
        </div>

        <form className="grid gap-3" onSubmit={submit}>
          <label className="grid gap-1.5 text-xs font-semibold text-[#3c403b]" htmlFor="new-password">
            <span>New password</span>
            <input
              className="h-[42px] w-full rounded-[9px] border border-[#e4e6df] bg-white px-3 text-[13px] font-normal text-[#20231f] outline-none transition placeholder:text-[#a4a8a0] focus:border-[#708876] focus:ring-[3px] focus:ring-[#4b7053]/10"
              autoComplete="new-password"
              id="new-password"
              minLength={6}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 6 characters"
              required
              type="password"
              value={password}
            />
          </label>

          <label className="grid gap-1.5 text-xs font-semibold text-[#3c403b]" htmlFor="confirm-new-password">
            <span>Confirm new password</span>
            <input
              className="h-[42px] w-full rounded-[9px] border border-[#e4e6df] bg-white px-3 text-[13px] font-normal text-[#20231f] outline-none transition placeholder:text-[#a4a8a0] focus:border-[#708876] focus:ring-[3px] focus:ring-[#4b7053]/10"
              autoComplete="new-password"
              id="confirm-new-password"
              minLength={6}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Enter your password again"
              required
              type="password"
              value={confirmPassword}
            />
          </label>

          {error && <p className="text-xs leading-relaxed text-[#a23c36]" role="alert">{error}</p>}
          <button className="mt-0.5 min-h-[43px] rounded-[9px] bg-[#314d3b] text-[13px] font-semibold text-white transition hover:bg-[#263d2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#708876] disabled:cursor-wait disabled:opacity-70" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Updating password…" : "Update password"}
          </button>
        </form>
      </section>
    </main>
  );
}
