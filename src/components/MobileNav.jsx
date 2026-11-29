import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  ReceiptText,
  Shapes,
  ChartNoAxesCombined,
  Landmark,
} from "lucide-react";

function MobileNav() {
  const location = useLocation();
  const currentPath = location.pathname;

  const navItems = [
    { label: "Home", path: "/dashboard", icon: LayoutDashboard },
    { label: "Activity", path: "/transactions", icon: ReceiptText },
    { label: "Category", path: "/categories", icon: Shapes },
    { label: "Analysis", path: "/analysis", icon: ChartNoAxesCombined },
    { label: "Accounts", path: "/accounts", icon: Landmark },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex h-16 items-center justify-around border-t border-slate-200 bg-white/95 backdrop-blur-md px-2 lg:hidden shadow-lg">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = currentPath === item.path;

        return (
          <Link
            key={item.path}
            to={item.path}
            className={`flex flex-1 flex-col items-center justify-center py-1 transition-colors ${
              isActive ? "text-indigo-600 font-bold" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <Icon size={20} className={isActive ? "text-indigo-600 stroke-[2.5]" : "text-slate-500"} />
            <span className="mt-1 text-[11px] font-medium leading-none">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export default MobileNav;
