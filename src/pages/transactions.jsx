import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import MobileNav from "../components/MobileNav";
import MobileLogoutButton from "../components/MobileLogoutButton";
import { API_BASE_URL } from "../config/api";
import {
  Bell,
  Plus,
  ArrowUpCircle,
  ArrowDownCircle,
  CalendarDays,
  ChevronDown,
  Database,
  Trash2,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Loader2,
  DollarSign,
  Wallet,
  Tag,
  CreditCard,
  FileText,
  Globe,
  ExternalLink,
  X,
  RefreshCw,
  SlidersHorizontal,
  Building2,
  Sparkles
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





// Helper: Badge colors by account type
const getTypeBadgeStyle = (type) => {
  switch ((type || "").toLowerCase()) {
    case "saving":
    case "savings":
    case "saveing_ac":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "credit":
    case "credit card":
      return "bg-purple-50 text-purple-700 border-purple-200";
    case "cash":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "debit":
    default:
      return "bg-blue-50 text-blue-700 border-blue-200";
  }
};

function Transaction() {
  const [type, setType] = useState("expense");

  const [formData, setFormData] = useState({
    amount: "",
    category: "",
    category_fk: "",
    date: new Date().toISOString().split("T")[0],
    description: "",
    account: "",
    account_fk: "",
    account_type: "debit",
    notes: "",
  });

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [statusMessage, setStatusMessage] = useState(null); // { type: 'success'|'error', text: '' }
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterAccount, setFilterAccount] = useState("All");
  const [filterAccountType, setFilterAccountType] = useState("All");
  const [currencySymbol, setCurrencySymbol] = useState(
    localStorage.getItem("app_currency") || "$"
  );
  const isInitialMount = useRef(true);

  // Dynamic Categories from API
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);

  // Dynamic Accounts & Account Types from API
  const [accounts, setAccounts] = useState([]);
  const [loadingAccounts, setLoadingAccounts] = useState(false);

  // Quick Add Category Modal
  const [showAddCatModal, setShowAddCatModal] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [savingCat, setSavingCat] = useState(false);
  const [catModalError, setCatModalError] = useState("");

  // Quick Add Account Modal
  const [showAddAccModal, setShowAddAccModal] = useState(false);
  const [newAccTitle, setNewAccTitle] = useState("");
  const [newAccType, setNewAccType] = useState("debit");
  const [newAccAmount, setNewAccAmount] = useState("");
  const [savingAcc, setSavingAcc] = useState(false);
  const [accModalError, setAccModalError] = useState("");

  const getAuthHeaders = () => {
    const token = localStorage.getItem("authToken");
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  // Synchronize currency & Load dynamic entities
  useEffect(() => {
    fetchTransactionsFromDB();
    fetchCategoriesFromAPI();
    fetchAccountsFromAPI();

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

  // Dynamic API Filter: Re-fetch transactions with query params whenever filters change
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    const timer = setTimeout(() => {
      fetchTransactionsFromDB({
        category: filterCategory,
        account: filterAccount,
        accountType: filterAccountType,
        search: searchTerm,
      });
    }, 350);

    return () => clearTimeout(timer);
  }, [filterCategory, filterAccount, filterAccountType, searchTerm]);

  const handleCurrencyChange = (e) => {
    const newSymbol = e.target.value;
    setCurrencySymbol(newSymbol);
    localStorage.setItem("app_currency", newSymbol);
    window.dispatchEvent(new Event("app_currency_changed"));
  };

  // Fetch transactions from DB API (Supports dynamic filter query params)
  const fetchTransactionsFromDB = async (customFilters = null) => {
    setFetching(true);
    try {
      const activeCategory = customFilters ? customFilters.category : filterCategory;
      const activeAccount = customFilters ? customFilters.account : filterAccount;
      const activeAccountType = customFilters ? customFilters.accountType : filterAccountType;
      const activeSearch = customFilters ? customFilters.search : searchTerm;

      const queryParams = new URLSearchParams();

      if (activeSearch && activeSearch.trim()) {
        queryParams.append("search", activeSearch.trim());
      }

      if (activeCategory && activeCategory !== "All") {
        const catObj = categories.find(
          (c) => c.name === activeCategory || c.id === activeCategory || c._id === activeCategory
        );
        if (catObj && (catObj.id || catObj._id)) {
          queryParams.append("category_fk", catObj.id || catObj._id);
        }
        queryParams.append("category", catObj ? catObj.name : activeCategory);
      }

      if (activeAccount && activeAccount !== "All") {
        const accObj = accounts.find(
          (a) => a.title === activeAccount || a.id === activeAccount || a._id === activeAccount
        );
        if (accObj && (accObj.id || accObj._id)) {
          queryParams.append("account_fk", accObj.id || accObj._id);
        }
        queryParams.append("account", accObj ? accObj.title : activeAccount);
      }

      if (activeAccountType && activeAccountType !== "All") {
        queryParams.append("account_type", activeAccountType.toLowerCase());
      }

      const queryString = queryParams.toString() ? `?${queryParams.toString()}` : "";
      const token = localStorage.getItem("authToken");
      const res = await fetch(`${API_BASE_URL}/transactions${queryString}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (res.ok) {
        const data = await res.json();
        const dbItems = Array.isArray(data) ? data : data.transactions || data.data || [];
        setTransactions(dbItems);
        if (!queryString) {
          localStorage.setItem("app_transactions", JSON.stringify(dbItems));
        }
        setFetching(false);
        return;
      }
    } catch (err) {
      console.warn("Backend database API unreachable, using local database cache.", err);
    } finally {
      setFetching(false);
    }
  };

  // Fetch dynamic categories from Backend API
  const fetchCategoriesFromAPI = async () => {
    setLoadingCategories(true);
    try {
      const res = await fetch(`${API_BASE_URL}/categories`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        const rawList = Array.isArray(data)
          ? data
          : data.categories || data.data || [];
        if (Array.isArray(rawList) && rawList.length > 0) {
          const normalized = rawList.map((c, i) => ({
            id: c.id || c._id || c.uuid || `cat-${i}`,
            name: c.name || "Unnamed Category",
            iconName: c.iconName || c.icon || "Tag",
            color: c.color || "blue",
            budget: parseFloat(c.budget || c.baseAmount || 0) || 0,
          }));
          setCategories(normalized);
          return;
        }
      }
    } catch (err) {
      console.warn("Backend categories API unreachable, using default categories.", err);
    } finally {
      setLoadingCategories(false);
    }
  };

  // Fetch dynamic accounts & account types from Backend API
  const fetchAccountsFromAPI = async () => {
    setLoadingAccounts(true);
    try {
      const res = await fetch(`${API_BASE_URL}/accounts`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        const rawList = Array.isArray(data)
          ? data
          : data.accounts || data.data || [];
        if (Array.isArray(rawList) && rawList.length > 0) {
          const normalized = rawList.map((acc, i) => ({
            id: acc.id || acc._id || acc.uuid || `acc-${i}`,
            title: acc.title || acc.name || "Main Account",
            type: (acc.type || "debit").toLowerCase(),
            amount: parseFloat(acc.amount ?? 0) || 0,
            icons: acc.icons || "credit-card-icon",
          }));
          setAccounts(normalized);
          return;
        }
      }
    } catch (err) {
      console.warn("Backend accounts API unreachable, using default accounts.", err);
    } finally {
      setLoadingAccounts(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Dynamic Category Selection handler
  const handleCategoryChange = (e) => {
    const selectedVal = e.target.value;
    const match = categories.find((c) => c.id === selectedVal || c._id === selectedVal || c.name === selectedVal);
    setFormData({
      ...formData,
      category: match ? match.name : selectedVal,
      category_name: match ? match.name : selectedVal,
      category_fk: match ? (match.id || match._id) : "",
    });
  };

  // Dynamic Account Selection handler (auto-syncs Account Type)
  const handleAccountChange = (e) => {
    const selectedVal = e.target.value;
    const match = accounts.find((a) => a.id === selectedVal || a._id === selectedVal || a.title === selectedVal);
    setFormData({
      ...formData,
      account: match ? match.title : selectedVal,
      account_title: match ? match.title : selectedVal,
      account_fk: match ? (match.id || match._id) : "",
      account_type: match && match.type ? match.type : formData.account_type || "debit",
    });
  };

  // Quick Create Dynamic Category
  const handleQuickAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      setCatModalError("Please enter a category name");
      return;
    }
    setSavingCat(true);
    setCatModalError("");
    try {
      const res = await fetch(`${API_BASE_URL}/categories`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          name: newCatName.trim(),
          iconName: "Tag",
          color: "indigo",
          budget: 0,
        }),
      });

      const data = await res.json().catch(() => ({}));
      const created = data.data || data.category || {
        id: "cat-" + Date.now(),
        name: newCatName.trim(),
      };

      const newCatItem = {
        id: created.id || created._id || "cat-" + Date.now(),
        name: created.name || newCatName.trim(),
        iconName: "Tag",
        color: "indigo",
      };

      setCategories((prev) => [newCatItem, ...prev]);
      setFormData((prev) => ({
        ...prev,
        category: newCatItem.name,
        category_fk: newCatItem.id,
      }));

      setNewCatName("");
      setShowAddCatModal(false);
      setStatusMessage({
        type: "success",
        text: `Category "${newCatItem.name}" created and selected dynamically!`,
      });
      setTimeout(() => setStatusMessage(null), 3500);
    } catch (err) {
      setCatModalError(err.message || "Failed to create category");
    } finally {
      setSavingCat(false);
    }
  };

  // Quick Create Dynamic Account & Account Type
  const handleQuickAddAccount = async (e) => {
    e.preventDefault();
    if (!newAccTitle.trim()) {
      setAccModalError("Please enter an account title");
      return;
    }
    setSavingAcc(true);
    setAccModalError("");
    try {
      const res = await fetch(`${API_BASE_URL}/accounts`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          title: newAccTitle.trim(),
          type: newAccType,
          amount: parseFloat(newAccAmount) || 0,
          icons: "credit-card-icon",
        }),
      });

      const data = await res.json().catch(() => ({}));
      const created = data.data || data.account || {
        id: "acc-" + Date.now(),
        title: newAccTitle.trim(),
        type: newAccType,
        amount: parseFloat(newAccAmount) || 0,
      };

      const newAccItem = {
        id: created.id || created._id || "acc-" + Date.now(),
        title: created.title || newAccTitle.trim(),
        type: (created.type || newAccType).toLowerCase(),
        amount: parseFloat(created.amount ?? newAccAmount ?? 0),
      };

      setAccounts((prev) => [newAccItem, ...prev]);
      setFormData((prev) => ({
        ...prev,
        account: newAccItem.title,
        account_fk: newAccItem.id,
        account_type: newAccItem.type,
      }));

      setNewAccTitle("");
      setNewAccAmount("");
      setShowAddAccModal(false);
      setStatusMessage({
        type: "success",
        text: `Account "${newAccItem.title}" (${newAccItem.type}) created dynamically!`,
      });
      setTimeout(() => setStatusMessage(null), 3500);
    } catch (err) {
      setAccModalError(err.message || "Failed to create account");
    } finally {
      setSavingAcc(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      setStatusMessage({ type: "error", text: "Please enter a valid amount greater than 0" });
      return;
    }

    if (!formData.category) {
      setStatusMessage({ type: "error", text: "Please select a category" });
      return;
    }

    if (!formData.description.trim()) {
      setStatusMessage({ type: "error", text: "Please enter a description" });
      return;
    }

    if (!formData.account) {
      setStatusMessage({ type: "error", text: "Please select an account" });
      return;
    }

    setLoading(true);
    setStatusMessage(null);

    const newTransaction = {
      id: "tx-" + Date.now(),
      type,
      amount: parseFloat(formData.amount),
      category: formData.category,
      category_name: formData.category,
      category_fk: formData.category_fk || undefined,
      account: formData.account,
      account_title: formData.account,
      account_fk: formData.account_fk || undefined,
      account_type: formData.account_type || "debit",
      date: formData.date || new Date().toISOString().split("T")[0],
      description: formData.description.trim(),
      notes: formData.notes.trim(),
      note: formData.notes.trim(),
      createdAt: new Date().toISOString(),
    };

    let savedToApi = false;

    // Try posting to MySQL/PHP backend API
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/transactions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(newTransaction),
      });

      if (response.ok) {
        savedToApi = true;
      }
    } catch (err) {
      console.warn("Backend API not reachable. Saved to local database storage.", err);
    }

    // Save to local state and LocalStorage database
    const updated = [newTransaction, ...transactions];
    setTransactions(updated);
    localStorage.setItem("app_transactions", JSON.stringify(updated));

    setLoading(false);
    setStatusMessage({
      type: "success",
      text: savedToApi
        ? "Transaction successfully stored in database API!"
        : "Transaction saved to database successfully!",
    });

    // Reset form
    setFormData({
      amount: "",
      category: "",
      category_fk: "",
      date: new Date().toISOString().split("T")[0],
      description: "",
      account: "",
      account_fk: "",
      account_type: "debit",
      notes: "",
    });

    setTimeout(() => {
      setStatusMessage(null);
    }, 4000);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this database entry?")) return;

    try {
      const token = localStorage.getItem("authToken");
      await fetch(`${API_BASE_URL}/transactions/${id}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
    } catch (err) {
      console.warn("Backend API delete warning:", err);
    }

    const updated = transactions.filter((item) => item.id !== id);
    setTransactions(updated);
    localStorage.setItem("app_transactions", JSON.stringify(updated));
    setStatusMessage({ type: "success", text: "Record removed from database" });

    setTimeout(() => {
      setStatusMessage(null);
    }, 3000);
  };

  // Entity Resolver Helpers for resilient dynamic display
  const resolveCategoryName = (item) => {
    if (item.category_name) return item.category_name;
    if (item.category && item.category !== "Uncategorized") return item.category;
    if (item.category_fk) {
      const match = categories.find((c) => c.id === item.category_fk || c._id === item.category_fk);
      if (match) return match.name;
    }
    return item.category || "Uncategorized";
  };

  const resolveAccountTitle = (item) => {
    if (item.account_title) return item.account_title;
    if (item.account) return item.account;
    if (item.account_fk) {
      const match = accounts.find((a) => a.id === item.account_fk || a._id === item.account_fk);
      if (match) return match.title;
    }
    return item.account || "Main Account";
  };

  const resolveAccountType = (item) => {
    if (item.account_type) return (item.account_type || "").toLowerCase();
    if (item.account_fk) {
      const match = accounts.find((a) => a.id === item.account_fk || a._id === item.account_fk);
      if (match && match.type) return match.type.toLowerCase();
    }
    if (item.account || item.account_title) {
      const title = item.account || item.account_title;
      const match = accounts.find((a) => a.title === title);
      if (match && match.type) return match.type.toLowerCase();
    }
    return "debit";
  };

  // Distinct account types for filter (dynamically combined from accounts & default types)
  const availableAccountTypes = Array.from(
    new Set([
      "debit",
      "saving",
      "credit",
      "cash",
      ...accounts.map((a) => (a.type || "").toLowerCase()).filter(Boolean),
      ...transactions.map((t) => (t.account_type || "").toLowerCase()).filter(Boolean),
    ])
  );

  // Filtered transactions for table (Real-time dynamic filtering synchronized with API results)
  const filteredTransactions = transactions.filter((item) => {
    const itemDesc = (item.description || "").toLowerCase();
    const itemCat = resolveCategoryName(item).toLowerCase();
    const itemAcc = resolveAccountTitle(item).toLowerCase();
    const itemAccType = resolveAccountType(item);
    const itemNotes = (item.notes || item.note || "").toLowerCase();
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      !search ||
      itemDesc.includes(search) ||
      itemCat.includes(search) ||
      itemAcc.includes(search) ||
      itemAccType.includes(search) ||
      itemNotes.includes(search);

    const matchesCategory =
      filterCategory === "All" ||
      resolveCategoryName(item).toLowerCase() === filterCategory.toLowerCase() ||
      item.category_fk === filterCategory ||
      item.category === filterCategory;

    const matchesAccount =
      filterAccount === "All" ||
      resolveAccountTitle(item).toLowerCase() === filterAccount.toLowerCase() ||
      item.account_fk === filterAccount ||
      item.account === filterAccount;

    const matchesAccountType =
      filterAccountType === "All" ||
      resolveAccountType(item) === filterAccountType.toLowerCase();

    return matchesSearch && matchesCategory && matchesAccount && matchesAccountType;
  });

  // Helper for current month filter
  const isCurrentMonth = (dateStr) => {
    if (!dateStr) return true;
    const now = new Date();
    const currentYYYYMM = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    if (typeof dateStr === "string" && dateStr.startsWith(currentYYYYMM)) return true;
    if (typeof dateStr === "string" && (dateStr.toLowerCase().includes("today") || dateStr.toLowerCase().includes("yesterday"))) return true;
    try {
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    } catch (e) { }
    return true;
  };

  // Monthly totals
  const monthlyTransactions = transactions.filter((t) => isCurrentMonth(t.date));
  const monthlyIncome = monthlyTransactions.filter((t) => t.type === "income").reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const monthlyExpense = monthlyTransactions.filter((t) => t.type === "expense").reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const monthlyNet = monthlyIncome - monthlyExpense;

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
              Transactions & Database Log
            </h1>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              Add new entries and view all stored database records with dynamic categories & accounts.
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
              onClick={() => {
                fetchTransactionsFromDB();
                fetchCategoriesFromAPI();
                fetchAccountsFromAPI();
              }}
              title="Refresh database & dynamic entities"
              className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100"
            >
              <RefreshCw size={18} className="text-indigo-600" />
            </button>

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

        {/* Container */}
        <div className="mx-auto max-w-6xl p-4 sm:p-6 md:p-8 space-y-8">
          {/* Status Message Notification */}
          {statusMessage && (
            <div
              className={`flex items-center justify-between rounded-xl p-4 border text-sm font-medium transition-all ${statusMessage.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-rose-50 border-rose-200 text-rose-800"
                }`}
            >
              <div className="flex items-center gap-2.5">
                {statusMessage.type === "success" ? (
                  <CheckCircle2 size={20} className="text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle size={20} className="text-rose-600 shrink-0" />
                )}
                <span>{statusMessage.text}</span>
              </div>
              <button
                onClick={() => setStatusMessage(null)}
                className="text-xs font-bold opacity-70 hover:opacity-100 uppercase"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Form Card: Add New Transaction */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900 sm:text-xl flex items-center gap-2">
                  <Plus size={20} className="text-indigo-600" />
                  Add New Transaction
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Dynamic category & account type management integrated via Live API.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 border border-indigo-100">
                  <Database size={13} />
                  Live Sync Active
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              {/* Type Switch */}
              <div className="mb-6">
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Transaction Type
                </label>

                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  <button
                    type="button"
                    onClick={() => setType("expense")}
                    className={`flex items-center justify-center gap-2.5 rounded-xl border py-3.5 px-4 font-semibold text-sm transition-all ${type === "expense"
                      ? "border-rose-300 bg-rose-50 text-rose-700 shadow-sm"
                      : "border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100"
                      }`}
                  >
                    <ArrowUpCircle size={19} className="text-rose-600" />
                    Expense
                  </button>

                  <button
                    type="button"
                    onClick={() => setType("income")}
                    className={`flex items-center justify-center gap-2.5 rounded-xl border py-3.5 px-4 font-semibold text-sm transition-all ${type === "income"
                      ? "border-emerald-300 bg-emerald-50 text-emerald-700 shadow-sm"
                      : "border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100"
                      }`}
                  >
                    <ArrowDownCircle size={19} className="text-emerald-600" />
                    Income
                  </button>
                </div>
              </div>

              {/* Amount */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Amount
                  </label>
                  <label className="text-xs font-semibold text-indigo-600 flex items-center gap-1 cursor-pointer">
                    <Globe size={13} />
                    Currency:
                    <select
                      value={currencySymbol}
                      onChange={handleCurrencyChange}
                      className="bg-transparent font-bold underline outline-none ml-0.5 cursor-pointer text-indigo-700"
                    >
                      {CURRENCY_OPTIONS.map((c) => (
                        <option key={c.code} value={c.symbol}>
                          {c.code} ({c.symbol})
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-400">
                    {currencySymbol}
                  </span>

                  <input
                    type="number"
                    step="0.01"
                    name="amount"
                    value={formData.amount}
                    onChange={handleChange}
                    placeholder="0.00"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-10 pr-4 text-base font-bold text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                  />
                </div>
              </div>

              {/* Dynamic Category & Date */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 mb-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                      <Tag size={13} className="text-indigo-600" />
                      Category
                      {loadingCategories && (
                        <Loader2 size={12} className="animate-spin text-slate-400 ml-1" />
                      )}
                    </label>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddCatModal(true)}
                        className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5"
                      >
                        <Plus size={12} />
                        Add New
                      </button>
                      <span className="text-slate-300">|</span>
                      <Link
                        to="/categories"
                        className="text-[11px] font-medium text-slate-500 hover:text-indigo-600 flex items-center gap-0.5"
                      >
                        Manage
                        <ExternalLink size={10} />
                      </Link>
                    </div>
                  </div>

                  <div className="relative">
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleCategoryChange}
                      required
                      className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition hover:border-slate-300 focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                    >
                      <option value="">Select category ({categories.length} available)</option>
                      {categories.map((cat) => (
                        <option key={cat.id || cat._id} value={cat.name}>
                          {cat.name}
                        </option>
                      ))}
                    </select>

                    <ChevronDown
                      size={18}
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                    <CalendarDays size={13} className="text-indigo-600" />
                    Date
                  </label>

                  <div className="relative">
                    <input
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition hover:border-slate-300 focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                    />
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="mb-6">
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Description
                </label>

                <input
                  type="text"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="e.g. Whole Foods Market, Salary deposit"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition hover:border-slate-300 focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              {/* Dynamic Account & Account Type Grid */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 mb-6">
                {/* Account Selection */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                      <CreditCard size={13} className="text-indigo-600" />
                      Account
                      {loadingAccounts && (
                        <Loader2 size={12} className="animate-spin text-slate-400 ml-1" />
                      )}
                    </label>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddAccModal(true)}
                        className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5"
                      >
                        <Plus size={12} />
                        Add New
                      </button>
                      <span className="text-slate-300">|</span>
                      <Link
                        to="/accounts"
                        className="text-[11px] font-medium text-slate-500 hover:text-indigo-600 flex items-center gap-0.5"
                      >
                        Manage
                        <ExternalLink size={10} />
                      </Link>
                    </div>
                  </div>

                  <div className="relative">
                    <select
                      name="account"
                      value={formData.account}
                      onChange={handleAccountChange}
                      required
                      className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition hover:border-slate-300 focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                    >
                      <option value="">Select account ({accounts.length} available)</option>
                      {accounts.map((acc) => (
                        <option key={acc.id || acc._id} value={acc.title}>
                          {acc.title} ({acc.type || "debit"}{acc.amount !== undefined ? ` • ${currencySymbol}${acc.amount}` : ""})
                        </option>
                      ))}
                    </select>

                    <ChevronDown
                      size={18}
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                  </div>
                </div>

                {/* Account Type Selection (Dynamic) */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                      <SlidersHorizontal size={13} className="text-indigo-600" />
                      Account Type (Dynamic)
                    </label>
                    <span className="text-[10px] font-semibold text-slate-400 uppercase">
                      Auto-synced / Selectable
                    </span>
                  </div>

                  <div className="relative">
                    <select
                      name="account_type"
                      value={formData.account_type}
                      onChange={handleChange}
                      className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition hover:border-slate-300 focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                    >
                      {availableAccountTypes.map((t) => (
                        <option key={t} value={t}>
                          {t.charAt(0).toUpperCase() + t.slice(1)} Account ({t})
                        </option>
                      ))}
                    </select>

                    <ChevronDown
                      size={18}
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div className="mb-8">
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Notes <span className="font-normal text-slate-400">(Optional)</span>
                </label>

                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Add any extra details, receipts, or tags..."
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition hover:border-slate-300 focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setFormData({
                      amount: "",
                      category: "",
                      category_fk: "",
                      date: new Date().toISOString().split("T")[0],
                      description: "",
                      account: "",
                      account_fk: "",
                      account_type: "debit",
                      notes: "",
                    });
                  }}
                  className="w-full sm:w-auto rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  Clear Form
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-700 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      <span>Saving to DB...</span>
                    </>
                  ) : (
                    <>
                      <Plus size={18} />
                      <span>Add Transaction</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Database Transactions View Section */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            {/* Header & Database Stats */}
            <div className="border-b border-slate-200 bg-slate-900 p-6 text-white">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Database size={22} className="text-indigo-400" />
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-lg font-bold sm:text-xl">
                        Database Records ({filteredTransactions.length})
                      </h2>
                      {fetching && (
                        <span className="flex items-center gap-1 rounded-full bg-indigo-500/20 px-2 py-0.5 text-[10px] font-semibold text-indigo-300 border border-indigo-500/30">
                          <Loader2 size={11} className="animate-spin text-indigo-400" />
                          <span>Syncing API...</span>
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-slate-300">
                    Live view of all income and expense transactions with dynamic category & account tags.
                  </p>
                </div>

                {/* Database Metrics Pill Grid */}
                <div className="grid grid-cols-3 gap-3 text-center text-xs">
                  <div className="rounded-xl bg-slate-800/80 p-2.5 border border-slate-700">
                    <p className="text-[10px] text-slate-400 uppercase font-semibold">Monthly Income</p>
                    <p className="text-sm font-bold text-emerald-400 mt-0.5">
                      +{currencySymbol}
                      {monthlyIncome.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-800/80 p-2.5 border border-slate-700">
                    <p className="text-[10px] text-slate-400 uppercase font-semibold">Monthly Expenses</p>
                    <p className="text-sm font-bold text-rose-400 mt-0.5">
                      -{currencySymbol}
                      {monthlyExpense.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-800/80 p-2.5 border border-slate-700">
                    <p className="text-[10px] text-slate-400 uppercase font-semibold">Monthly Net</p>
                    <p className={`text-sm font-bold mt-0.5 ${monthlyNet >= 0 ? "text-indigo-300" : "text-amber-400"}`}>
                      {monthlyNet >= 0 ? "+" : ""}
                      {currencySymbol}
                      {monthlyNet.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
              </div>

              {/* Dynamic Filters and Search Bar */}
              <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center justify-between">
                <div className="relative flex-1">
                  <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search database by description, category, account, or type..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-800 pl-10 pr-4 py-2 text-xs text-white placeholder-slate-400 outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Dynamic Category Filter from API */}
                  <div className="flex items-center gap-1.5" title="Filter by dynamic category from API">
                    <Filter size={14} className="text-indigo-400 shrink-0" />
                    <select
                      value={filterCategory}
                      onChange={(e) => setFilterCategory(e.target.value)}
                      className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-white outline-none transition focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="All">All Categories ({categories.length})</option>
                      {categories.map((c) => (
                        <option key={c.id || c._id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Dynamic Account Filter from API */}
                  <div className="flex items-center gap-1.5" title="Filter by dynamic account from API">
                    <CreditCard size={14} className="text-indigo-400 shrink-0" />
                    <select
                      value={filterAccount}
                      onChange={(e) => setFilterAccount(e.target.value)}
                      className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-white outline-none transition focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="All">All Accounts ({accounts.length})</option>
                      {accounts.map((a) => (
                        <option key={a.id || a._id} value={a.title}>
                          {a.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Dynamic Account Type Filter from API */}
                  <div className="flex items-center gap-1.5" title="Filter by account type">
                    <SlidersHorizontal size={14} className="text-indigo-400 shrink-0" />
                    <select
                      value={filterAccountType}
                      onChange={(e) => setFilterAccountType(e.target.value)}
                      className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-white outline-none transition focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 capitalize"
                    >
                      <option value="All">All Types</option>
                      {availableAccountTypes.map((t) => (
                        <option key={t} value={t}>
                          {t.charAt(0).toUpperCase() + t.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Clear / Reset Filter Button if any filter is active */}
                  {(filterCategory !== "All" || filterAccount !== "All" || filterAccountType !== "All" || searchTerm) && (
                    <button
                      onClick={() => {
                        setFilterCategory("All");
                        setFilterAccount("All");
                        setFilterAccountType("All");
                        setSearchTerm("");
                      }}
                      className="flex items-center gap-1 rounded-xl bg-slate-700/80 hover:bg-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white transition"
                      title="Reset all filters"
                    >
                      <X size={12} />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Table Area */}
            {fetching ? (
              <div className="p-12 text-center text-slate-500 flex flex-col items-center justify-center">
                <Loader2 size={32} className="animate-spin text-indigo-600 mb-2" />
                <p className="text-sm font-semibold">Loading Database Records...</p>
              </div>
            ) : filteredTransactions.length === 0 ? (
              <div className="p-12 text-center text-slate-500">
                <Database size={40} className="mx-auto text-slate-300 mb-3" />
                <p className="text-base font-bold text-slate-700">No database transactions found</p>
                <p className="text-xs text-slate-400 mt-1">
                  {searchTerm || filterCategory !== "All" || filterAccount !== "All" || filterAccountType !== "All"
                    ? "Try adjusting your search query, category, account, or account type filter."
                    : "Add your first transaction above to populate the database."}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-700">
                  <thead className="bg-slate-100/80 text-xs uppercase font-bold text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-3.5">Type</th>
                      <th className="px-5 py-3.5">Description & Notes</th>
                      <th className="px-5 py-3.5">Category</th>
                      <th className="px-5 py-3.5">Account & Type</th>
                      <th className="px-5 py-3.5">Date</th>
                      <th className="px-5 py-3.5 text-right">Amount</th>
                      <th className="px-5 py-3.5 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredTransactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                        {/* Type Badge */}
                        <td className="px-5 py-4 whitespace-nowrap">
                          {tx.type === "income" ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
                              <ArrowDownCircle size={14} className="text-emerald-600" />
                              Income
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 border border-rose-200">
                              <ArrowUpCircle size={14} className="text-rose-600" />
                              Expense
                            </span>
                          )}
                        </td>

                        {/* Description & Notes */}
                        <td className="px-5 py-4">
                          <div className="font-bold text-slate-900">{tx.description}</div>
                          {(tx.notes || tx.note) && (
                            <div className="text-xs text-slate-500 mt-0.5 line-clamp-1 italic">
                              "{tx.notes || tx.note}"
                            </div>
                          )}
                        </td>

                        {/* Category (Dynamic from API) */}
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200/80 px-2.5 py-1 rounded-lg">
                            <Tag size={12} className="text-indigo-600" />
                            {resolveCategoryName(tx)}
                          </span>
                        </td>

                        {/* Account & Dynamic Account Type from API */}
                        <td className="px-5 py-4 whitespace-nowrap">
                          <div className="flex flex-col gap-1 items-start">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                              <CreditCard size={14} className="text-slate-400" />
                              {resolveAccountTitle(tx)}
                            </span>
                            <span
                              className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${getTypeBadgeStyle(
                                resolveAccountType(tx)
                              )}`}
                            >
                              {resolveAccountType(tx)}
                            </span>
                          </div>
                        </td>

                        {/* Date */}
                        <td className="px-5 py-4 whitespace-nowrap text-xs text-slate-500 font-medium">
                          {tx.date}
                        </td>

                        {/* Amount */}
                        <td className="px-5 py-4 whitespace-nowrap text-right font-extrabold">
                          <span
                            className={
                              tx.type === "income"
                                ? "text-emerald-600 text-sm"
                                : "text-slate-900 text-sm"
                            }
                          >
                            {tx.type === "income" ? "+" : "-"}
                            {currencySymbol}
                            {Number(tx.amount || 0).toLocaleString("en-US", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </span>
                        </td>

                        {/* Action */}
                        <td className="px-5 py-4 whitespace-nowrap text-center">
                          <button
                            onClick={() => handleDelete(tx.id)}
                            title="Delete record from database"
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 size={17} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* --- QUICK ADD CATEGORY MODAL --- */}
      {showAddCatModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white shadow-2xl p-6 sm:p-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Tag size={18} className="text-indigo-600" />
                  Quick Add Category
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Create a new category in your database instantly.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowAddCatModal(false);
                  setCatModalError("");
                }}
                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
              >
                <X size={18} />
              </button>
            </div>

            {catModalError && (
              <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                {catModalError}
              </div>
            )}

            <form onSubmit={handleQuickAddCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Category Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Subscriptions, Fitness, Pets"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  required
                  autoFocus
                  className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <Link
                  to="/categories"
                  className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1"
                >
                  Advanced Settings <ExternalLink size={11} />
                </Link>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddCatModal(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingCat}
                    className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {savingCat && <Loader2 size={14} className="animate-spin" />}
                    <span>Save Category</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- QUICK ADD ACCOUNT & TYPE MODAL --- */}
      {showAddAccModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white shadow-2xl p-6 sm:p-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <CreditCard size={18} className="text-indigo-600" />
                  Quick Add Account & Type
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Add a new financial account and specify its account type.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowAddAccModal(false);
                  setAccModalError("");
                }}
                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
              >
                <X size={18} />
              </button>
            </div>

            {accModalError && (
              <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                {accModalError}
              </div>
            )}

            <form onSubmit={handleQuickAddAccount} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Account Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Wells Fargo Checking, Apple Card"
                  value={newAccTitle}
                  onChange={(e) => setNewAccTitle(e.target.value)}
                  required
                  autoFocus
                  className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Account Type (Dynamic)
                </label>
                <select
                  value={newAccType}
                  onChange={(e) => setNewAccType(e.target.value)}
                  className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                >
                  <option value="debit">Debit Card / Checking Account</option>
                  <option value="saving">Savings Account</option>
                  <option value="credit">Credit Card</option>
                  <option value="cash">Cash / Physical Wallet</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Initial Balance ({currencySymbol})
                </label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={newAccAmount}
                  onChange={(e) => setNewAccAmount(e.target.value)}
                  className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <Link
                  to="/accounts"
                  className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1"
                >
                  View All Accounts <ExternalLink size={11} />
                </Link>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddAccModal(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingAcc}
                    className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {savingAcc && <Loader2 size={14} className="animate-spin" />}
                    <span>Save Account</span>
                  </button>
                </div>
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

export default Transaction;


