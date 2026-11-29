import React from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";

function MobileLogoutButton() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    localStorage.removeItem("registeredUser");
    navigate("/login", { replace: true });
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      aria-label="Logout"
      title="Logout"
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-rose-600 transition hover:bg-rose-100 active:scale-95 sm:h-10 sm:w-auto sm:gap-1.5 sm:px-3 lg:hidden"
    >
      <LogOut size={17} />
      <span className="hidden sm:inline text-xs font-semibold">Logout</span>
    </button>
  );
}

export default MobileLogoutButton;
