import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";

const App = () => {
  const user = useSelector((state) => state.auth.user);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="grid min-h-[calc(100vh-4rem)] place-items-center bg-[#f5f5f1] px-4 py-8 [background-image:radial-gradient(ellipse_at_12%_18%,rgb(218_226_211_/_54%),transparent_32%),radial-gradient(ellipse_at_91%_86%,rgb(232_222_205_/_46%),transparent_30%)]">
        <section className="w-full max-w-[458px] rounded-[20px] border border-[#e2e4dc] bg-white/95 p-8 shadow-[0_24px_70px_rgb(34_43_34_/_8%)] sm:p-10">
          <div className="inline-flex items-center gap-2 font-bold tracking-[-0.8px] text-[#20231f]">
            <span className="grid size-7 place-items-center rounded-[9px] bg-[#314d3b] font-serif text-[21px] leading-none text-white" aria-hidden="true">s</span>
            <span className="text-[19px]">snitch</span>
          </div>

          <div className="my-9">
            <p className="mb-2.5 text-[11px] font-bold uppercase tracking-[1.15px] text-[#718071]">Welcome to Snitch</p>
            <h1 className="m-0 text-[31px] font-semibold tracking-[-1.25px] text-[#20231f]">{user?.fullname ? `Hello, ${user.fullname}` : "Hello"}</h1>
            <p className="mt-2 text-sm leading-relaxed text-[#777b74]">
              You are signed in and ready to use the app.
            </p>
          </div>
          {user?.role === "seller" && (
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#314d3b] px-5 text-sm font-semibold text-white no-underline transition hover:bg-[#263d2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#708876]"
              to="/products/create"
            >
              Create a product
            </Link>
          )}
        </section>
      </main>
    </div>
  )
}

export default App
