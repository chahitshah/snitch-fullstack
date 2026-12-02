import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../features/auth/hook/useAuth.js";

const linkClassName =
  "rounded-md px-3 py-2 text-sm font-medium text-[#526653] transition hover:bg-[#f1f4ef] hover:text-[#263d2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#708876]";

export default function Navbar() {
  const user = useSelector((state) => state.auth.user);
  const { handleLogout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const menuRef = useRef(null);
  const profileButtonRef = useRef(null);

  useEffect(() => {
    function handlePointerDown(event) {
      if (
        !menuRef.current?.contains(event.target) &&
        !profileButtonRef.current?.contains(event.target)
      ) {
        setIsMenuOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function showProfile() {
    setIsMenuOpen(false);
    navigate("/profile");
  }

  const navigationItems = [
    { label: "Home", to: user?.role === "seller" ? "/products/all" : "/welcome" },
    ...(user?.role === "seller"
      ? [{ label: "Seller studio", mobileLabel: "Sell", to: "/products/create" }]
      : []),
  ];

  function renderNavigation(isMobile = false) {
    return (
      <nav
        className={
          isMobile
            ? "flex items-center justify-center gap-1 border-t border-[#edf0e9] px-2 py-1 sm:hidden"
            : "absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 sm:flex sm:gap-3"
        }
        aria-label={isMobile ? "Mobile navigation" : "Main navigation"}
      >
        {navigationItems.map((item) =>
          item.to ? (
            <Link className={linkClassName} key={item.label} to={item.to}>
              {isMobile ? item.mobileLabel || item.label : item.label}
            </Link>
          ) : (
            <button className={linkClassName} key={item.label} onClick={item.onClick} type="button">
              {item.label}
            </button>
          ),
        )}
      </nav>
    );
  }

  async function handleLogoutClick() {
    setLogoutError("");

    try {
      await handleLogout();
      navigate("/login", { replace: true });
    } catch {
      setLogoutError("We couldn't log you out. Please try again.");
    }
  }

  const initials = user?.fullname
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <>
      <header className="relative z-20 border-b border-[#e5e7e0] bg-white/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link
            className="inline-flex shrink-0 items-center gap-2 font-bold tracking-[-0.8px] text-[#20231f] no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#708876]"
            to="/welcome"
            aria-label="Snitch home"
          >
            <span className="grid size-8 place-items-center rounded-[10px] bg-[#314d3b] font-serif text-[21px] leading-none text-white" aria-hidden="true">s</span>
            <span className="text-xl">snitch</span>
          </Link>

          {renderNavigation()}

          <div className="relative ml-auto">
            <button
              ref={profileButtonRef}
              aria-controls="profile-menu"
              aria-expanded={isMenuOpen}
              aria-haspopup="menu"
              aria-label="Open profile menu"
              className="grid size-10 place-items-center rounded-full border border-[#dfe4dc] bg-[#f4f7f2] text-[#314d3b] transition hover:bg-[#e9eee7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#708876]"
              onClick={() => {
                setLogoutError("");
                setIsMenuOpen((open) => !open);
              }}
              type="button"
            >
              {initials ? (
                <span className="text-xs font-bold">{initials}</span>
              ) : (
                <svg aria-hidden="true" className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 21a8 8 0 0 0-16 0m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
                </svg>
              )}
            </button>

            {isMenuOpen && (
              <div
                ref={menuRef}
                className="absolute right-0 top-12 w-56 rounded-xl border border-[#e2e4dc] bg-white p-2 shadow-[0_16px_40px_rgb(34_43_34_/_12%)]"
                id="profile-menu"
                role="menu"
              >
                <div className="border-b border-[#edf0e9] px-3 py-2">
                  <p className="truncate text-sm font-semibold text-[#20231f]">{user?.fullname || "Your account"}</p>
                  <p className="truncate text-xs text-[#777b74]">{user?.email}</p>
                </div>
                <button
                  className="mt-1 w-full rounded-lg px-3 py-2 text-left text-sm text-[#3c403b] transition hover:bg-[#f4f7f2] focus-visible:outline-2 focus-visible:outline-[#708876]"
                  onClick={showProfile}
                  role="menuitem"
                  type="button"
                >
                  My Profile
                </button>
                <button
                  className="w-full rounded-lg px-3 py-2 text-left text-sm text-[#a23c36] transition hover:bg-[#fff3f1] focus-visible:outline-2 focus-visible:outline-[#a23c36] disabled:opacity-60"
                  disabled={!user}
                  onClick={handleLogoutClick}
                  role="menuitem"
                  type="button"
                >
                  Logout
                </button>
                {logoutError && <p className="px-3 py-2 text-xs text-[#a23c36]" role="alert">{logoutError}</p>}
              </div>
            )}
          </div>
        </div>
        {renderNavigation(true)}
      </header>

    </>
  );
}
