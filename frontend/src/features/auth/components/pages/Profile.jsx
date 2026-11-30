import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../../../components/Navbar.jsx";
import { useAuth } from "../../hook/useAuth.js";

const inputClassName =
  "mt-1.5 min-h-11 w-full rounded-xl border border-[#e4e6df] bg-white px-3.5 text-sm text-[#20231f] outline-none transition placeholder:text-[#a4a8a0] focus:border-[#708876] focus:ring-4 focus:ring-[#4b7053]/10";

function getErrorMessage(error, fallback) {
  const responseData = error.response?.data;
  return (
    responseData?.errors?.[0]?.msg ??
    responseData?.message ??
    fallback
  );
}

export default function Profile() {
  const user = useSelector((state) => state.auth.user);
  const { getProfile, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullname: user?.fullname ?? "",
    contact: user?.contact ?? "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    getProfile()
      .then((profile) => {
        if (!isCurrent) return;
        setForm({
          fullname: profile.fullname ?? "",
          contact: profile.contact ?? "",
        });
      })
      .catch((requestError) => {
        if (!isCurrent) return;

        if (requestError.response?.status === 401) {
          navigate("/login", { replace: true });
          return;
        }

        setError(
          getErrorMessage(requestError, "We couldn't load your profile. Please try again."),
        );
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [getProfile, navigate, retryCount]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError("");
    setSuccess("");
  }

  async function submitProfile(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsSaving(true);

    try {
      const updatedUser = await updateProfile({
        fullname: form.fullname.trim(),
        contact: form.contact.trim(),
      });
      setForm({
        fullname: updatedUser.fullname ?? "",
        contact: updatedUser.contact ?? "",
      });
      setSuccess("Your profile has been updated.");
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        navigate("/login", { replace: true });
        return;
      }

      setError(
        getErrorMessage(requestError, "We couldn't save your profile. Please try again."),
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f5f5f1]">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="mb-6">
          <p className="mb-1 text-[11px] font-bold uppercase tracking-[1.15px] text-[#718071]">Your account</p>
          <h1 className="m-0 text-3xl font-semibold tracking-[-1.25px] text-[#20231f]">My Profile</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#777b74]">
            View and update your Snitch account details.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
          <section className="rounded-2xl border border-[#e2e4dc] bg-white p-5 shadow-[0_16px_45px_rgb(34_43_34_/_5%)] sm:p-7" aria-labelledby="personal-details-title">
            <h2 className="text-base font-semibold text-[#20231f]" id="personal-details-title">Personal details</h2>
            {isLoading ? (
              <p className="mt-5 text-sm text-[#777b74]" role="status">Loading your profile…</p>
            ) : error && !user ? (
              <div className="mt-5">
                <p className="text-sm text-[#a23c36]" role="alert">{error}</p>
                <button
                  className="mt-4 rounded-lg bg-[#314d3b] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#263d2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#708876]"
                  onClick={() => {
                    setIsLoading(true);
                    setError("");
                    setRetryCount((count) => count + 1);
                  }}
                  type="button"
                >
                  Try again
                </button>
              </div>
            ) : (
              <form className="mt-5 grid gap-4" onSubmit={submitProfile}>
                <label className="block text-xs font-semibold text-[#3c403b]">
                  Full name
                  <input
                    className={inputClassName}
                    autoComplete="name"
                    maxLength={50}
                    minLength={2}
                    name="fullname"
                    onChange={updateField}
                    required
                    value={form.fullname}
                  />
                </label>

                <label className="block text-xs font-semibold text-[#3c403b]">
                  Contact number
                  <input
                    className={inputClassName}
                    autoComplete="tel"
                    name="contact"
                    onChange={updateField}
                    required
                    type="tel"
                    value={form.contact}
                  />
                </label>

                <label className="block text-xs font-semibold text-[#3c403b]">
                  Email address
                  <input
                    className={`${inputClassName} cursor-not-allowed bg-[#f7f8f5] text-[#777b74]`}
                    autoComplete="email"
                    readOnly
                    value={user?.email ?? ""}
                  />
                  <span className="mt-1.5 block text-[11px] font-normal text-[#858a82]">Email address cannot be changed here.</span>
                </label>

                {error && <p className="text-sm text-[#a23c36]" role="alert">{error}</p>}
                {success && <p className="rounded-lg bg-[#f1f6ef] px-3 py-2.5 text-sm text-[#36583c]" role="status">{success}</p>}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    className="min-h-11 rounded-xl bg-[#314d3b] px-5 text-sm font-semibold text-white transition hover:bg-[#263d2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#708876] disabled:cursor-wait disabled:opacity-70"
                    disabled={isSaving}
                    type="submit"
                  >
                    {isSaving ? "Saving changes…" : "Save changes"}
                  </button>
                  <Link className="text-sm font-semibold text-[#526653] underline-offset-4 hover:underline" to="/welcome">
                    Cancel
                  </Link>
                </div>
              </form>
            )}
          </section>

          <aside className="h-fit rounded-2xl border border-[#e2e4dc] bg-white p-5 shadow-[0_16px_45px_rgb(34_43_34_/_5%)] sm:p-6">
            <div className="grid size-14 place-items-center rounded-full bg-[#e9eee7] text-lg font-bold text-[#314d3b]" aria-hidden="true">
              {form.fullname.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "S"}
            </div>
            <h2 className="mt-4 text-lg font-semibold text-[#20231f]">{form.fullname || "Your account"}</h2>
            <p className="mt-1 break-all text-sm text-[#777b74]">{user?.email}</p>
            <span className="mt-4 inline-flex rounded-full bg-[#f1f6ef] px-3 py-1 text-xs font-semibold capitalize text-[#36583c]">
              {user?.role || "buyer"} account
            </span>
          </aside>
        </div>
      </main>
    </div>
  );
}