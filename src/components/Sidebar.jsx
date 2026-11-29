import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ReceiptText,
  Shapes,
  ChartNoAxesCombined,
  Landmark,
  CircleHelp,
  LogOut,
  Plus,
} from "lucide-react";

function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    localStorage.removeItem("registeredUser");
    navigate("/login", { replace: true });
  };

  const navItems = [
    { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { label: "Transactions", path: "/transactions", icon: ReceiptText },
    { label: "Categories", path: "/categories", icon: Shapes },
    { label: "Analysis", path: "/analysis", icon: ChartNoAxesCombined },
    { label: "Accounts", path: "/accounts", icon: Landmark },
  ];

  return (
    <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 flex-col border-r border-slate-200 bg-white px-5 py-6 lg:flex">
      {/* Brand Logo */}
      <Link to="/dashboard" className="mb-8 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-lg font-bold text-white shadow-sm">
          E
        </div>
        <div>
          <h1 className="text-base font-bold tracking-tight text-slate-900 leading-none">
            Expense Tracker
          </h1>
          <p className="mt-1 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
            with Analytics
          </p>
        </div>
      </Link>

      {/* Navigation */}
      <nav className="flex flex-col gap-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPath === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${isActive
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
            >
              <Icon size={19} className={isActive ? "text-white" : "text-slate-500"} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Quick Action */}
      <div className="mt-6 px-1">
        <Link
          to="/transactions"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition-all hover:bg-indigo-700 active:scale-[0.98]"
        >
          <Plus size={18} />
          Add Transaction
        </Link>
      </div>

      {/* Bottom Actions */}
      <div className="mt-auto flex flex-col gap-1 pt-6 border-t border-slate-100">
        <a
          href="#"
          onClick={(e) => e.preventDefault()}
          className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
        >
          <CircleHelp size={18} />
          Help & Support
        </a>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50 text-left"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
