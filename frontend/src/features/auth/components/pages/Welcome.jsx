import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import App from "../../../../app/App.jsx";
import { useAuth } from "../../hook/useAuth.js";

function getErrorMessage(error, fallback) {
  const responseData = error.response?.data;
  return (
    responseData?.errors?.[0]?.msg ??
    responseData?.message ??
    fallback
  );
}

const Welcome = () => {
  const { getProfile, handleSetPassword, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [setupError, setSetupError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isPasswordSet, setIsPasswordSet] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    getProfile()
      .then((user) => {
        if (!isCurrent) return;

        if (user.contact) {
          setIsAuthenticated(true);
        }
      })
      .catch((error) => {
        if (!isCurrent) return;

        if (error.response?.status === 401) {
          navigate("/login", { replace: true });
          return;
        }

        setProfileError(
          getErrorMessage(error, "We couldn't load your profile. Please try again."),
        );
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [getProfile, navigate, retryCount]);

  async function submitContact(event) {
    event.preventDefault();
    setSetupError("");

    if (password !== confirmPassword) {
      setSetupError("Your passwords do not match.");
      return;
    }

    setIsSaving(true);

    try {
      if (!isPasswordSet) {
        await handleSetPassword({ password });
        setIsPasswordSet(true);
      }

      await updateProfile({ contact: contact.trim() });
      setIsAuthenticated(true);
    } catch (error) {
      if (error.response?.status === 401) {
        navigate("/login", { replace: true });
        return;
      }

      setSetupError(
        getErrorMessage(error, "We couldn't finish setting up your account. Please try again."),
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f5f5f1] p-4 [background-image:radial-gradient(ellipse_at_12%_18%,rgb(218_226_211_/_54%),transparent_32%),radial-gradient(ellipse_at_91%_86%,rgb(232_222_205_/_46%),transparent_30%)]">
        <p className="text-sm font-medium text-[#526653]" role="status">Loading your profile…</p>
      </main>
    );
  }

  if (isAuthenticated) return <App />;

  return (
    <main className="grid min-h-screen place-items-center bg-[#f5f5f1] p-4 [background-image:radial-gradient(ellipse_at_12%_18%,rgb(218_226_211_/_54%),transparent_32%),radial-gradient(ellipse_at_91%_86%,rgb(232_222_205_/_46%),transparent_30%)]">
      <section className="w-full max-w-[420px] rounded-[20px] border border-[#e2e4dc] bg-white/95 px-6 py-6 shadow-[0_24px_70px_rgb(34_43_34_/_8%)] sm:px-8" aria-labelledby="welcome-title">
        <div className="inline-flex items-center gap-2 text-[17px] font-bold tracking-[-0.8px] text-[#20231f]">
          <span className="grid size-[26px] place-items-center rounded-[9px] bg-[#314d3b] font-serif text-[19px] leading-none text-white" aria-hidden="true">s</span>
          <span>snitch</span>
        </div>

        {profileError ? (
          <div className="mt-6">
            <h1 className="m-0 text-[24px] font-semibold tracking-[-1px] text-[#20231f]" id="welcome-title">We couldn’t load your profile</h1>
            <p className="mt-2 text-sm leading-relaxed text-[#777b74]" role="alert">{profileError}</p>
            <button
              className="mt-5 min-h-[43px] w-full rounded-[9px] bg-[#314d3b] text-[13px] font-semibold text-white transition hover:bg-[#263d2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#708876]"
              onClick={() => {
                setIsLoading(true);
                setProfileError("");
                setRetryCount((count) => count + 1);
              }}
              type="button"
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            <div className="my-5">
              <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[1.15px] text-[#718071]">One last step</p>
              <h1 className="m-0 text-[28px] font-semibold tracking-[-1.25px] leading-tight text-[#20231f]" id="welcome-title">Add your contact number</h1>
              <p className="mt-1 text-sm leading-relaxed text-[#777b74]">Add a contact number and create a password so you can also sign in with your email.</p>
            </div>

            <form className="grid gap-3" onSubmit={submitContact}>
              <label className="grid gap-1.5 text-xs font-semibold text-[#3c403b]">
                <span>Contact number</span>
                <input
                  className="h-[42px] w-full rounded-[9px] border border-[#e4e6df] bg-white px-3 text-[13px] font-normal text-[#20231f] outline-none transition placeholder:text-[#a4a8a0] focus:border-[#708876] focus:ring-[3px] focus:ring-[#4b7053]/10"
                  autoComplete="tel"
                  onChange={(event) => setContact(event.target.value)}
                  placeholder="Your phone number"
                  required
                  type="tel"
                  value={contact}
                />
              </label>

              <label className="grid gap-1.5 text-xs font-semibold text-[#3c403b]">
                <span>Create a password</span>
                <input
                  className="h-[42px] w-full rounded-[9px] border border-[#e4e6df] bg-white px-3 text-[13px] font-normal text-[#20231f] outline-none transition placeholder:text-[#a4a8a0] focus:border-[#708876] focus:ring-[3px] focus:ring-[#4b7053]/10"
                  autoComplete="new-password"
                  minLength={6}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 6 characters"
                  required
                  type="password"
                  value={password}
                />
              </label>

              <label className="grid gap-1.5 text-xs font-semibold text-[#3c403b]">
                <span>Confirm password</span>
                <input
                  className="h-[42px] w-full rounded-[9px] border border-[#e4e6df] bg-white px-3 text-[13px] font-normal text-[#20231f] outline-none transition placeholder:text-[#a4a8a0] focus:border-[#708876] focus:ring-[3px] focus:ring-[#4b7053]/10"
                  autoComplete="new-password"
                  minLength={6}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Enter your password again"
                  required
                  type="password"
                  value={confirmPassword}
                />
              </label>

              {setupError && <p className="text-xs leading-relaxed text-[#a23c36]" role="alert">{setupError}</p>}
              <button
                className="mt-0.5 min-h-[43px] rounded-[9px] bg-[#314d3b] text-[13px] font-semibold text-white transition hover:bg-[#263d2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#708876] disabled:cursor-wait disabled:opacity-70"
                disabled={isSaving}
                type="submit"
              >
                {isSaving ? "Saving…" : "Continue"}
              </button>
            </form>
          </>
        )}
      </section>
    </main>
  );
};

export default Welcome;
