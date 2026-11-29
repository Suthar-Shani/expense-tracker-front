import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import MobileNav from "../components/MobileNav";
import MobileLogoutButton from "../components/MobileLogoutButton";
import { API_BASE_URL as BASE_API_URL } from "../config/api";
import {
  Bell,
  Search,
  Plus,
  Utensils,
  Wallet,
  Zap,
  Car,
  Film,
  HeartPulse,
  ShoppingBag,
  Home,
  MoreVertical,
  Globe,
  Briefcase,
  GraduationCap,
  Plane,
  Gift,
  Coffee,
  Smartphone,
  Tag,
  PiggyBank,
  X,
  Check,
  Trash2,
  Edit2,
  Loader2,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

const API_BASE_URL = `${BASE_API_URL}/categories`;

const CURRENCY_OPTIONS = [
  { code: "USD", symbol: "$" },
  { code: "INR", symbol: "₹" },
  { code: "EUR", symbol: "€" },
  { code: "GBP", symbol: "£" },
  { code: "JPY", symbol: "¥" },
  { code: "CAD", symbol: "CA$" },
  { code: "AUD", symbol: "A$" },
];

const AVAILABLE_ICONS = [
  { name: "Utensils", icon: Utensils, label: "Food & Dining" },
  { name: "Wallet", icon: Wallet, label: "Finance / Income" },
  { name: "Zap", icon: Zap, label: "Utilities" },
  { name: "Car", icon: Car, label: "Transport" },
  { name: "Film", icon: Film, label: "Entertainment" },
  { name: "HeartPulse", icon: HeartPulse, label: "Healthcare" },
  { name: "ShoppingBag", icon: ShoppingBag, label: "Shopping" },
  { name: "Home", icon: Home, label: "Housing & Rent" },
  { name: "Briefcase", icon: Briefcase, label: "Business" },
  { name: "GraduationCap", icon: GraduationCap, label: "Education" },
  { name: "Plane", icon: Plane, label: "Travel" },
  { name: "Gift", icon: Gift, label: "Gifts" },
  { name: "Coffee", icon: Coffee, label: "Drinks & Cafe" },
  { name: "Smartphone", icon: Smartphone, label: "Gadgets" },
  { name: "Tag", icon: Tag, label: "General" },
  { name: "PiggyBank", icon: PiggyBank, label: "Savings" },
];

const ICON_MAP = AVAILABLE_ICONS.reduce((acc, curr) => {
  acc[curr.name] = curr.icon;
  return acc;
}, {});

const AVAILABLE_COLORS = [
  { id: "green", name: "Emerald", iconBg: "bg-emerald-100 text-emerald-600", barBg: "bg-emerald-500" },
  { id: "teal", name: "Teal", iconBg: "bg-teal-100 text-teal-600", barBg: "bg-teal-500" },
  { id: "orange", name: "Amber", iconBg: "bg-amber-100 text-amber-600", barBg: "bg-amber-500" },
  { id: "blue", name: "Blue", iconBg: "bg-blue-100 text-blue-600", barBg: "bg-blue-500" },
  { id: "purple", name: "Purple", iconBg: "bg-purple-100 text-purple-600", barBg: "bg-purple-500" },
  { id: "red", name: "Rose", iconBg: "bg-rose-100 text-rose-600", barBg: "bg-rose-500" },
  { id: "pink", name: "Pink", iconBg: "bg-pink-100 text-pink-600", barBg: "bg-pink-500" },
  { id: "yellow", name: "Yellow", iconBg: "bg-yellow-100 text-yellow-600", barBg: "bg-yellow-500" },
  { id: "indigo", name: "Indigo", iconBg: "bg-indigo-100 text-indigo-600", barBg: "bg-indigo-500" },
  { id: "cyan", name: "Cyan", iconBg: "bg-cyan-100 text-cyan-600", barBg: "bg-cyan-500" },
];

// Helper: Normalize category payload from backend API
const normalizeCategory = (cat, index = 0) => {
  const id = cat.id || cat.uuid || cat._id || `cat-${index}`;
  const name = cat.name || "Unnamed Category";

  let iconName = cat.iconName || cat.icon || "";
  if (!iconName || !ICON_MAP[iconName]) {
    const lower = name.toLowerCase();
    if (lower.includes("food") || lower.includes("grocer") || lower.includes("din") || lower.includes("eat")) iconName = "Utensils";
    else if (lower.includes("income") || lower.includes("salary") || lower.includes("pay") || lower.includes("earn")) iconName = "Wallet";
    else if (lower.includes("util") || lower.includes("bill") || lower.includes("power") || lower.includes("electr")) iconName = "Zap";
    else if (lower.includes("car") || lower.includes("transport") || lower.includes("fuel") || lower.includes("gas") || lower.includes("travel")) iconName = "Car";
    else if (lower.includes("entertain") || lower.includes("movie") || lower.includes("film") || lower.includes("stream")) iconName = "Film";
    else if (lower.includes("health") || lower.includes("med") || lower.includes("doc")) iconName = "HeartPulse";
    else if (lower.includes("shop") || lower.includes("fashion") || lower.includes("cloth") || lower.includes("lifestyle")) iconName = "ShoppingBag";
    else if (lower.includes("home") || lower.includes("rent") || lower.includes("house")) iconName = "Home";
    else if (lower.includes("work") || lower.includes("biz") || lower.includes("business")) iconName = "Briefcase";
    else if (lower.includes("educat") || lower.includes("school") || lower.includes("course")) iconName = "GraduationCap";
    else if (lower.includes("gift")) iconName = "Gift";
    else if (lower.includes("cafe") || lower.includes("coffee")) iconName = "Coffee";
    else if (lower.includes("phone") || lower.includes("gadget") || lower.includes("tech")) iconName = "Smartphone";
    else if (lower.includes("save") || lower.includes("bank") || lower.includes("invest")) iconName = "PiggyBank";
    else iconName = "Tag";
  }

  const colorList = ["green", "teal", "orange", "blue", "purple", "red", "pink", "yellow", "indigo", "cyan"];
  const color = cat.color || colorList[index % colorList.length] || "indigo";

  return {
    id,
    name,
    iconName,
    color,
    baseAmount: parseFloat(cat.budget ?? cat.baseAmount ?? cat.amount ?? 0) || 0,
    baseTxCount: parseInt(cat.txCount ?? cat.baseTxCount ?? 0, 10) || 0,
  };
};

function Categories() {
  const [searchTerm, setSearchTerm] = useState("");
  const [currencySymbol, setCurrencySymbol] = useState(
    localStorage.getItem("app_currency") || "$"
  );

  const [categoriesList, setCategoriesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [apiStatus, setApiStatus] = useState("checking"); // 'connected' | 'offline'
  const [statusMessage, setStatusMessage] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [activeMenuId, setActiveMenuId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    iconName: "Utensils",
    color: "green",
    budget: "",
  });

  // Get Auth Bearer headers
  const getAuthHeaders = () => {
    const token = localStorage.getItem("authToken");
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  // Fetch categories dynamically from backend API (No localStorage persistence)
  const fetchCategoriesFromAPI = async () => {
    setLoading(true);
    setStatusMessage("");
    try {
      const res = await fetch(API_BASE_URL, {
        method: "GET",
        headers: getAuthHeaders(),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || `API error (${res.status})`);
      }

      const data = await res.json();
      const rawList = Array.isArray(data)
        ? data
        : data.categories || data.data || [];

      const normalized = (Array.isArray(rawList) ? rawList : []).map((c, i) =>
        normalizeCategory(c, i)
      );

      setCategoriesList(normalized);
      setApiStatus("connected");
      setStatusMessage("Synced live with backend");
    } catch (err) {
      console.error("Backend Categories API error:", err);
      setApiStatus("offline");
      setStatusMessage(err.message || "Failed to connect to API");
      setCategoriesList([]);
    } finally {
      setLoading(false);
    }
  };

  // Initial load - clean up legacy localStorage key and fetch from API
  useEffect(() => {
    localStorage.removeItem("app_categories");
    fetchCategoriesFromAPI();
  }, []);

  // Currency synchronization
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

  const openAddModal = () => {
    setEditingCategory(null);
    setFormData({
      name: "",
      iconName: "Utensils",
      color: "green",
      budget: "",
    });
    setShowAddModal(true);
  };

  const openEditModal = (cat) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.name,
      iconName: cat.iconName || "Utensils",
      color: cat.color || "green",
      budget: cat.baseAmount || "",
    });
    setActiveMenuId(null);
    setShowAddModal(true);
  };

  // Delete Category dynamically via API
  const handleDeleteCategory = async (catId) => {
    if (!window.confirm("Are you sure you want to delete this category?")) return;

    setActiveMenuId(null);
    setDeletingId(catId);

    try {
      const res = await fetch(`${API_BASE_URL}/${catId}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || `Delete failed with status ${res.status}`);
      }

      setCategoriesList((prev) => prev.filter((c) => c.id !== catId));
    } catch (err) {
      console.error("API delete error:", err);
      alert(err.message || "Failed to delete category from backend.");
    } finally {
      setDeletingId(null);
    }
  };

  // Create or Update Category dynamically via API
  const handleSubmitCategory = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const payload = {
      name: formData.name.trim(),
      iconName: formData.iconName,
      color: formData.color,
      budget: parseFloat(formData.budget) || 0,
    };

    setSubmitting(true);

    try {
      if (editingCategory) {
        // PUT /api/categories/:id
        const categoryId = editingCategory.id;
        const res = await fetch(`${API_BASE_URL}/${categoryId}`, {
          method: "PUT",
          headers: getAuthHeaders(),
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.message || `Update failed with status ${res.status}`);
        }

        const data = await res.json().catch(() => ({}));
        const serverItem = data.data || data.category || payload;
        const normalized = normalizeCategory({ ...editingCategory, ...serverItem, ...payload });

        setCategoriesList((prev) =>
          prev.map((c) => (c.id === categoryId ? { ...c, ...normalized } : c))
        );
      } else {
        // POST /api/categories
        const res = await fetch(API_BASE_URL, {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.message || `Creation failed with status ${res.status}`);
        }

        const data = await res.json().catch(() => ({}));
        const serverItem = data.data || data.category || {
          id: data.id || data.uuid || `cat-${Date.now()}`,
          ...payload,
        };
        const normalized = normalizeCategory(serverItem, categoriesList.length);

        setCategoriesList((prev) => [...prev, normalized]);
      }

      setShowAddModal(false);
    } catch (err) {
      console.error("API save error:", err);
      alert(err.message || "Failed to save category. Please check backend connection.");
    } finally {
      setSubmitting(false);
    }
  };

  const iconColorsMap = AVAILABLE_COLORS.reduce((acc, c) => {
    acc[c.id] = c.iconBg;
    return acc;
  }, {});

  const progressColorsMap = AVAILABLE_COLORS.reduce((acc, c) => {
    acc[c.id] = c.barBg;
    return acc;
  }, {});

  // Calculate live transactions from localStorage if present
  const getCategoryStats = (cat) => {
    let txCount = cat.baseTxCount || 0;
    let totalAmount = cat.baseAmount || 0;

    try {
      const savedTx = localStorage.getItem("app_transactions");
      if (savedTx) {
        const txList = JSON.parse(savedTx);
        const matchingTx = txList.filter(
          (t) => t.category && t.category.toLowerCase() === cat.name.toLowerCase()
        );
        if (matchingTx.length > 0) {
          txCount += matchingTx.length;
          totalAmount += matchingTx.reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);
        }
      }
    } catch (e) {
      console.error(e);
    }

    return { txCount, totalAmount };
  };

  const filteredCategories = categoriesList.filter((cat) =>
    cat.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content */}
      <main className="min-h-screen pb-24 lg:ml-64 lg:pb-8">
        {/* Header */}
        <header className="sticky top-0 z-30 flex flex-col gap-3 sm:flex-row sm:items-center justify-between border-b border-slate-200 bg-white/95 backdrop-blur-md px-4 py-4 sm:px-6 md:px-8">
          <div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Categories
            </h1>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              Manage and organize your spending categories.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Currency Selector */}
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700">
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

            {/* Search Input */}
            <div className="flex w-full sm:w-64 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
              <Search size={17} className="text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="Search category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
            </div>

            <button
              aria-label="Notifications"
              className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100"
            >
              <Bell size={20} />
            </button>

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white shadow-sm sm:h-10 sm:w-10 sm:text-sm">
              SS
            </div>

            <MobileLogoutButton />
          </div>
        </header>

        {/* Categories Content */}
        <section className="p-4 sm:p-6 md:p-8">
          {/* Section Bar */}
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center justify-between">
            <div className="flex items-center gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                    Category Overview
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      apiStatus === "connected"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        apiStatus === "connected" ? "bg-emerald-500 animate-pulse" : "bg-amber-500"
                      }`}
                    />
                    {apiStatus === "connected" ? "Live API" : "Local Sync"}
                  </span>
                </div>
                <p className="text-xs text-slate-500 sm:text-sm">
                  {loading
                    ? "Connecting to API..."
                    : `Showing ${filteredCategories.length} categories`}
                  {statusMessage && (
                    <span className="hidden sm:inline ml-2 text-slate-400">
                      • {statusMessage}
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={fetchCategoriesFromAPI}
                disabled={loading}
                title="Refresh from API"
                className="flex items-center justify-center rounded-xl border border-slate-200 bg-white p-3 text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw size={17} className={loading ? "animate-spin text-indigo-600" : ""} />
              </button>

              <button
                onClick={openAddModal}
                className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-700 active:scale-[0.98]"
              >
                <Plus size={18} />
                Add Category
              </button>
            </div>
          </div>

          {/* Loading Skeleton */}
          {loading && categoriesList.length === 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div className="h-11 w-11 rounded-xl bg-slate-200" />
                    <div className="h-6 w-6 rounded bg-slate-200" />
                  </div>
                  <div className="mb-3 h-5 w-2/3 rounded bg-slate-200" />
                  <div className="mb-3 flex justify-between">
                    <div className="h-4 w-1/3 rounded bg-slate-200" />
                    <div className="h-4 w-1/4 rounded bg-slate-200" />
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-200" />
                </div>
              ))}
            </div>
          ) : filteredCategories.length === 0 ? (
            /* Empty State */
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 mb-3">
                <Tag size={28} />
              </div>
              <h3 className="text-base font-bold text-slate-800">
                {searchTerm ? "No matching categories" : "No categories found"}
              </h3>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                {searchTerm
                  ? `No categories match "${searchTerm}". Try another search or create a new category.`
                  : "Get started by adding your first income or expense category."}
              </p>
              <button
                onClick={openAddModal}
                className="mt-4 flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700 transition"
              >
                <Plus size={15} />
                Create Category
              </button>
            </div>
          ) : (
            /* Cards Grid */
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredCategories.map((category, index) => {
                const Icon = ICON_MAP[category.iconName] || Utensils;
                const iconStyle = iconColorsMap[category.color] || "bg-indigo-100 text-indigo-600";
                const barStyle = progressColorsMap[category.color] || "bg-indigo-500";

                const { txCount, totalAmount } = getCategoryStats(category);
                const formattedAmount = `${currencySymbol}${totalAmount.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}`;

                const isMenuOpen = activeMenuId === category.id;
                const isBeingDeleted = deletingId === category.id;

                return (
                  <div
                    key={category.id || index}
                    className={`relative rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md ${
                      isBeingDeleted ? "opacity-40 pointer-events-none" : ""
                    }`}
                  >
                    {/* Top Header */}
                    <div className="mb-4 flex items-center justify-between">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconStyle}`}
                      >
                        <Icon size={20} />
                      </div>

                      <div className="relative">
                        <button
                          onClick={() => setActiveMenuId(isMenuOpen ? null : category.id)}
                          disabled={isBeingDeleted}
                          className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg transition hover:bg-slate-100 disabled:opacity-50"
                        >
                          {isBeingDeleted ? (
                            <Loader2 size={16} className="animate-spin text-rose-500" />
                          ) : (
                            <MoreVertical size={18} />
                          )}
                        </button>

                        {isMenuOpen && (
                          <div className="absolute right-0 top-8 z-20 w-36 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                            <button
                              onClick={() => openEditModal(category)}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                            >
                              <Edit2 size={14} className="text-slate-500" />
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteCategory(category.id)}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                            >
                              <Trash2 size={14} />
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Category Name */}
                    <h3 className="mb-3 text-base font-bold text-slate-900">
                      {category.name}
                    </h3>

                    {/* Info Row */}
                    <div className="mb-3 flex items-center justify-between text-xs">
                      <span className="text-slate-500">
                        {txCount} transactions
                      </span>
                      <strong className="font-bold text-slate-900">
                        {formattedAmount}
                      </strong>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${barStyle}`}
                        style={{ width: `${Math.min(100, 30 + (index % 6) * 12)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Modal: Add / Edit Category */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl transition-all">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {editingCategory ? "Edit Category" : "Add New Category"}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {editingCategory
                      ? "Update category details and icon styling"
                      : "Create a custom category for your transactions"}
                  </p>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmitCategory} className="mt-4 space-y-4">
                {/* Category Name */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Subscriptions, Travel, Salary"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 transition"
                  />
                </div>

                {/* Amount / Target (Optional) */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Target / Budget Amount ({currencySymbol})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.budget}
                    onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 transition"
                  />
                </div>

                {/* Icon Selection */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Select Icon
                  </label>
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 max-h-36 overflow-y-auto p-1 border border-slate-100 rounded-xl bg-slate-50">
                    {AVAILABLE_ICONS.map((item) => {
                      const IconComp = item.icon;
                      const isSelected = formData.iconName === item.name;
                      return (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() => setFormData({ ...formData, iconName: item.name })}
                          title={item.label}
                          className={`flex h-10 w-10 items-center justify-center rounded-xl transition ${isSelected
                              ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                              : "bg-white text-slate-600 hover:bg-slate-200/60"
                            }`}
                        >
                          <IconComp size={18} />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Color Scheme Selection */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Theme Color
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {AVAILABLE_COLORS.map((c) => {
                      const isSelected = formData.color === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setFormData({ ...formData, color: c.id })}
                          className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition border ${isSelected
                              ? "border-indigo-600 bg-indigo-50 text-indigo-700 shadow-sm"
                              : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                            }`}
                        >
                          <span className={`h-3 w-3 rounded-full ${c.barBg}`} />
                          {c.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Modal Footer Actions */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {submitting ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Check size={16} />
                    )}
                    {submitting
                      ? "Saving..."
                      : editingCategory
                      ? "Update Category"
                      : "Save Category"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Navigation */}
      <MobileNav />
    </div>
  );
}

export default Categories;

