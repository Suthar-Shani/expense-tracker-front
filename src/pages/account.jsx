import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import MobileNav from "../components/MobileNav";
import MobileLogoutButton from "../components/MobileLogoutButton";
import { API_BASE_URL } from "../config/api";
import {
  Bell,
  Plus,
  Landmark,
  Wallet,
  CreditCard,
  Banknote,
  MoreVertical,
  ArrowUpRight,
  ArrowDownRight,
  Pencil,
  Trash2,
  X,
  Loader2,
  Globe
} from "lucide-react";

const CURRENCY_OPTIONS = [
  { code: "USD", symbol: "$" },
  { code: "INR", symbol: "₹" },
  { code: "EUR", symbol: "€" },
  { code: "GBP", symbol: "£" },
  { code: "JPY", symbol: "¥" },
  { code: "CAD", symbol: "CA$" },
  { code: "AUD", symbol: "A$" },
];

function Accounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [currencySymbol, setCurrencySymbol] = useState(
    localStorage.getItem("app_currency") || "$"
  );

  useEffect(() => {
    const syncCurrency = () => {
      setCurrencySymbol(localStorage.getItem("app_currency") || "$");
    };

    syncCurrency();
    window.addEventListener("app_currency_changed", syncCurrency);
    window.addEventListener("storage", syncCurrency);

    return () => {
      window.removeEventListener("app_currency_changed", syncCurrency);
      window.removeEventListener("storage", syncCurrency);
    };
  }, []);

  const handleCurrencyChange = (e) => {
    const newSymbol = e.target.value;
    setCurrencySymbol(newSymbol);
    localStorage.setItem("app_currency", newSymbol);
    window.dispatchEvent(new Event("app_currency_changed"));
  };

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    type: "debit",
    amount: "",
    icons: "credit-card-icon",
  });

  // Get Auth Token from localStorage
  const getAuthToken = () => {
    return localStorage.getItem("authToken") || "";
  };

  // Helper mapping icon string to Lucide component
  const getAccountIcon = (iconName) => {
    switch (iconName) {
      case "wallet-icon-v2":
      case "wallet":
        return Wallet;
      case "banknote-icon":
      case "cash":
        return Banknote;
      case "landmark-icon":
      case "bank":
        return Landmark;
      case "credit-card-icon":
      case "credit":
      default:
        return CreditCard;
    }
  };

  // Helper color map by account type
  const getTypeColor = (type) => {
    switch ((type || "").toLowerCase()) {
      case "saving":
      case "savings":
        return "bg-emerald-100 text-emerald-600";
      case "credit":
      case "credit card":
        return "bg-purple-100 text-purple-600";
      case "cash":
        return "bg-amber-100 text-amber-600";
      case "debit":
      default:
        return "bg-blue-100 text-blue-600";
    }
  };

  // Fetch all accounts from backend
  const fetchAccounts = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/accounts`, {
        headers: {
          Authorization: `Bearer ${getAuthToken()}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();
      if (response.ok) {
        setAccounts(data.accounts || data.data || []);
      } else {
        if (response.status === 401 || (data.message && data.message.includes("Invalid or expired token"))) {
          localStorage.removeItem("authToken");
          setError("Your session has expired or token is invalid. Please log in again.");
          return;
        }
        throw new Error(data.message || "Failed to fetch accounts");
      }
    } catch (err) {
      console.error("Fetch accounts error:", err);
      // Fallback dummy data if backend is offline
      setAccounts([
        {
          id: "acc_1",
          uuid: "acc_1",
          title: "Checking Account",
          type: "debit",
          amount: 8450.75,
          icons: "credit-card-icon",
        },
        {
          id: "acc_2",
          uuid: "acc_2",
          title: "Savings Account",
          type: "saving",
          amount: 12680.50,
          icons: "wallet-icon-v2",
        },
        {
          id: "acc_3",
          uuid: "acc_3",
          title: "Credit Card",
          type: "credit",
          amount: 1245.30,
          icons: "credit-card-icon",
        },
        {
          id: "acc_4",
          uuid: "acc_4",
          title: "Cash",
          type: "cash",
          amount: 850.00,
          icons: "banknote-icon",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  // Open Modal for Create
  const handleOpenAddModal = () => {
    setIsEditing(false);
    setCurrentId(null);
    setFormData({
      title: "bank_ac",
      type: "debit",
      amount: "",
      icons: "credit-card-icon",
    });
    setModalError("");
    setIsModalOpen(true);
  };

  // Open Modal for Edit
  const handleOpenEditModal = (account) => {
    setIsEditing(true);
    setCurrentId(account.id || account.uuid);
    setFormData({
      title: account.title || account.name || "",
      type: account.type || "debit",
      amount: account.amount !== undefined ? account.amount : "",
      icons: account.icons || "credit-card-icon",
    });
    setModalError("");
    setActiveMenuId(null);
    setIsModalOpen(true);
  };

  // Handle Form Submit (POST create or PUT edit)
  const handleSubmitForm = async (e) => {
    e.preventDefault();
    setModalLoading(true);
    setModalError("");

    const payload = {
      type: formData.type,
      amount: parseFloat(formData.amount) || 0,
      title: formData.title,
      icons: formData.icons,
    };

    try {
      const url = isEditing
        ? `${API_BASE_URL}/accounts/${currentId}`
        : `${API_BASE_URL}/accounts`;
      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(url, {
        method: method,
        headers: {
          Authorization: `Bearer ${getAuthToken()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || data.status === "error") {
        const errorMsg = data.errors
          ? Object.values(data.errors).join(", ")
          : data.message || "Failed to save account";
        throw new Error(errorMsg);
      }

      setIsModalOpen(false);
      fetchAccounts();
    } catch (err) {
      setModalError(err.message || "Error communicating with server");
    } finally {
      setModalLoading(false);
    }
  };

  // Handle Delete Account (DELETE api/accounts/:id)
  const handleDeleteAccount = async (id) => {
    if (!window.confirm("Are you sure you want to delete this account?")) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/accounts/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${getAuthToken()}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        setAccounts((prev) => prev.filter((a) => (a.id || a.uuid) !== id));
      } else {
        const data = await response.json();
        alert(data.message || "Failed to delete account");
      }
    } catch (err) {
      console.error("Delete error:", err);
      // Fallback local removal
      setAccounts((prev) => prev.filter((a) => (a.id || a.uuid) !== id));
    } finally {
      setActiveMenuId(null);
    }
  };

  // Calculate total combined balance
  const totalBalance = accounts.reduce(
    (sum, item) => sum + (parseFloat(item.amount) || 0),
    0
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content */}
      <main className="min-h-screen pb-24 lg:ml-64 lg:pb-8">
        {/* Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 backdrop-blur-md px-4 py-4 sm:px-6 md:px-8">
          <div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Accounts
            </h1>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              Manage your connected bank accounts and cash cards.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Currency Selector */}
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
              <Globe size={15} className="text-indigo-600 shrink-0" />
              <select
                value={currencySymbol}
                onChange={handleCurrencyChange}
                className="bg-transparent font-bold outline-none cursor-pointer text-slate-900"
              >
                {CURRENCY_OPTIONS.map((c) => (
                  <option key={c.code} value={c.symbol}>
                    {c.code} ({c.symbol})
                  </option>
                ))}
              </select>
            </div>

            <button
              aria-label="Notifications"
              className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100"
            >
              <Bell size={20} />
            </button>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white shadow-sm sm:h-10 sm:w-10 sm:text-sm">
              SS
            </div>

            <MobileLogoutButton />
          </div>
        </header>

        {/* Page Content */}
        <section className="p-4 sm:p-6 md:p-8">
          {/* Controls Bar */}
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                Your Accounts
              </h2>
              <p className="text-xs text-slate-500 sm:text-sm">
                Overview of liquid assets and cards
              </p>
            </div>

            <button
              onClick={handleOpenAddModal}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-700 active:scale-[0.98]"
            >
              <Plus size={18} />
              Add Account
            </button>
          </div>

          {/* Total Balance Card */}
          <div className="mb-6 rounded-2xl bg-slate-900 p-6 text-white shadow-md">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Total Combined Balance
                </p>
                <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                  {currencySymbol}{totalBalance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </h2>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-indigo-400">
                <Wallet size={24} />
              </div>
            </div>

            <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
              <ArrowUpRight size={16} />
              <span>+8.6% growth from last month</span>
            </div>
          </div>

          {/* Loading Indicator */}
          {loading ? (
            <div className="flex items-center justify-center py-12 text-slate-500 gap-2">
              <Loader2 size={24} className="animate-spin text-indigo-600" />
              <span className="text-sm font-medium">Loading accounts...</span>
            </div>
          ) : (
            /* Account Cards Grid */
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {accounts.map((account) => {
                const id = account.id || account.uuid;
                const IconComponent = getAccountIcon(account.icons);
                const colorClass = getTypeColor(account.type);

                return (
                  <div
                    key={id}
                    className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md flex flex-col justify-between"
                  >
                    <div>
                      {/* Top Row */}
                      <div className="mb-5 flex items-center justify-between">
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-xl ${colorClass}`}
                        >
                          <IconComponent size={20} />
                        </div>

                        <div className="relative">
                          <button
                            onClick={() =>
                              setActiveMenuId((prev) => (prev === id ? null : id))
                            }
                            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition"
                          >
                            <MoreVertical size={18} />
                          </button>

                          {/* Action Dropdown Menu */}
                          {activeMenuId === id && (
                            <div className="absolute right-0 top-8 z-20 w-36 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg animate-in fade-in zoom-in-95">
                              <button
                                onClick={() => handleOpenEditModal(account)}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
                              >
                                <Pencil size={14} className="text-slate-500" />
                                Edit Account
                              </button>
                              <button
                                onClick={() => handleDeleteAccount(id)}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
                              >
                                <Trash2 size={14} />
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Title & Type */}
                      <h3 className="font-bold text-slate-900 text-base">
                        {account.title || account.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-400 capitalize">
                        {account.type} Account
                      </p>
                    </div>

                    {/* Balance */}
                    <div className="mt-5 border-t border-slate-100 pt-4">
                      <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                        Current Balance
                      </p>
                      <h4 className="mt-1 text-xl font-extrabold text-slate-900">
                        {currencySymbol}{(parseFloat(account.amount) || 0).toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                        })}
                      </h4>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Recent Account Activity */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
              <div>
                <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                  Account Activity
                </h3>
                <p className="text-xs text-slate-400">Recent movements</p>
              </div>

              <button className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:underline sm:text-sm">
                View All
              </button>
            </div>

            {/* List */}
            <div className="divide-y divide-slate-100">

            </div>
          </div>
        </section>
      </main>

      {/* --- ADD / EDIT ACCOUNT MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white shadow-2xl p-6 sm:p-8">
            {/* Modal Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {isEditing ? "Edit Account" : "Add New Account"}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isEditing
                    ? "Update your account details below"
                    : "Enter details for your new account"}
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmitForm} className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Account Title
                </label>
                <select
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  required
                  className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                >
                  <option value="bank_ac">Bank Account (bank_ac)</option>
                  <option value="savings">Savings Account (savings)</option>
                  <option value="caredit card">Credit Card (caredit card)</option>
                  <option value="chash">Cash (chash)</option>
                </select>
              </div>

              {/* Type */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Account Type
                </label>
                <select
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value })
                  }
                  className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                >
                  <option value="debit">Debit Account</option>
                  <option value="saving">Savings Account</option>
                  <option value="credit">Credit Card</option>
                  <option value="cash">Cash</option>
                </select>
              </div>

              {/* Amount */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Initial Amount ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="1500.50"
                  value={formData.amount}
                  onChange={(e) =>
                    setFormData({ ...formData, amount: e.target.value })
                  }
                  required
                  className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              {/* Icons */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Account Icon
                </label>
                <select
                  value={formData.icons}
                  onChange={(e) =>
                    setFormData({ ...formData, icons: e.target.value })
                  }
                  className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                >
                  <option value="credit-card-icon">Credit Card Icon</option>
                  <option value="wallet-icon-v2">Wallet Icon</option>
                  <option value="landmark-icon">Bank / Landmark Icon</option>
                  <option value="banknote-icon">Cash / Banknote Icon</option>
                </select>
              </div>

              {/* Modal Error */}
              {modalError && (
                <p className="text-xs font-semibold text-rose-600 text-center py-1">
                  {modalError}
                </p>
              )}

              {/* Submit Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 h-11 rounded-xl border border-slate-200 font-semibold text-xs text-slate-600 hover:bg-slate-100 transition"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="flex-1 h-11 rounded-xl bg-indigo-600 font-semibold text-xs text-white hover:bg-indigo-700 active:scale-[0.98] transition shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 disabled:opacity-70"
                >
                  {modalLoading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>SAVING...</span>
                    </>
                  ) : (
                    <span>{isEditing ? "UPDATE ACCOUNT" : "CREATE ACCOUNT"}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mobile Navigation */}
      <MobileNav />
    </div>
  );
}

export default Accounts;