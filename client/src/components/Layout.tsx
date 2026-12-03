import { Outlet, useLocation } from "react-router-dom";
import Footer from "./Footer";
import Navbar from "./Navbar";

export default function Layout() {
  // The home page is full-width (its hero touches both edges), so it skips the page container.
  const isHome = useLocation().pathname === "/";

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className={isHome ? "flex-1" : "mx-auto w-full max-w-6xl flex-1 px-4 py-10"}>
        {/* The current page is drawn here */}
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
