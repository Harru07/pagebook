import { NavLink, Outlet } from "react-router-dom";

// Add a tab here whenever a new admin section is built.
const TABS = [{ to: "/admin/orders", label: "Orders" }];

export default function AdminLayout() {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-5xl sm:text-6xl">Admin</h1>
        <nav className="flex flex-wrap gap-2" aria-label="Admin sections">
          {TABS.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `border-[3px] border-ink px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-wider transition ${
                  isActive ? "bg-ink text-acid-yellow" : "bg-chalk hover:bg-acid-yellow"
                }`
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>
      </div>
      <Outlet />
    </div>
  );
}
