import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import MobileNav from "../components/MobileNav";
import MobileLogoutButton from "../components/MobileLogoutButton";
import { API_BASE_URL } from "../config/api";
import {
  Bell,
  Wallet,
  ArrowDown,
  ArrowUp,
  TrendingUp,
  TrendingDown,
  PlusCircle,
  MinusCircle,
  Database,
  ArrowDownCircle,
  ArrowUpCircle,
  Globe,
  Plus,
  X,
  Loader2,
  CheckCircle2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  AlertCircle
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

const DEFAULT_AUTH_TOKEN =
  "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpYXQiOjE3OTI5OTg5MjgsImV4cCI6MTc5MzI1ODEyOCwic3ViIjp7ImlkIjoiNThlNzNiMmMtYTYzNi00N2E0LTgyZjYtNzQzNjJkMGUxMTg0IiwibmFtZSI6InZpc2hhbCIsImVtYWlsIjoidmlzaGFsQGdtYWlsLmNvbSJ9fQ.yWYUM1OzLM0cstNwn1MxPUj96IZPBQPGkoeunXFj8xA";

const getCurrentYearMonth = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
};

function Dashboard() {
  const [transactions, setTransactions] = useState([]);
  const [currencySymbol, setCurrencySymbol] = useState(
    localStorage.getItem("app_currency") || "$"
  );

  // Dashboard Summary API states
  const [selectedMonth, setSelectedMonth] = useState(getCurrentYearMonth());
  const [summaryData, setSummaryData] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState("");

  // Spending Overview Chart API states
  const [overviewMonths, setOverviewMonths] = useState(12);
  const [overviewData, setOverviewData] = useState(null);
  const [overviewLoading, setOverviewLoading] = useState(false);
  const [overviewError, setOverviewError] = useState("");

  // Expense Breakdown API states
  const [breakdownData, setBreakdownData] = useState(null);
  const [breakdownLoading, setBreakdownLoading] = useState(false);
  const [breakdownError, setBreakdownError] = useState("");

  // Recent Transactions API states
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [recentLoading, setRecentLoading] = useState(false);
  const [recentError, setRecentError] = useState("");

  // Add Income Modal State
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [savingIncome, setSavingIncome] = useState(false);
  const [successToast, setSuccessToast] = useState("");
  const [incomeForm, setIncomeForm] = useState({
    amount: "",
    description: "",
    category: "Income",
    account: "Checking Account",
    date: new Date().toISOString().split("T")[0],
  });

  const getAuthToken = () => {
    return localStorage.getItem("authToken") || DEFAULT_AUTH_TOKEN;
  };

  // Fetch Summary Cards from backend API
  const fetchDashboardSummary = async (monthVal = selectedMonth) => {
    setSummaryLoading(true);
    setSummaryError("");
    try {
      const token = getAuthToken();
      const url = monthVal
        ? `${API_BASE_URL}/dashboard/summary?month=${encodeURIComponent(monthVal)}`
        : `${API_BASE_URL}/dashboard/summary`;

      const res = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (res.ok) {
        const result = await res.json();
        if (result && result.data) {
          setSummaryData(result.data);
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        setSummaryError(errData.message || `API error ${res.status}`);
      }
    } catch (err) {
      console.warn("Dashboard summary API fetch error:", err);
      setSummaryError("Unable to reach backend summary API.");
    } finally {
      setSummaryLoading(false);
    }
  };

  // Fetch Spending Overview chart data from backend API
  const fetchSpendingOverview = async (monthsCount = overviewMonths) => {
    setOverviewLoading(true);
    setOverviewError("");
    try {
      const token = getAuthToken();
      const res = await fetch(
        `${API_BASE_URL}/dashboard/spending-overview?months=${monthsCount}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );

      if (res.ok) {
        const result = await res.json();
        if (result && result.data) {
          setOverviewData(result.data);
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        setOverviewError(errData.message || `API error ${res.status}`);
      }
    } catch (err) {
      console.warn("Spending overview API fetch error:", err);
      setOverviewError("Unable to reach spending overview API.");
    } finally {
      setOverviewLoading(false);
    }
  };

  // Fetch Expense Breakdown from backend API
  const fetchExpenseBreakdown = async (monthVal = selectedMonth) => {
    setBreakdownLoading(true);
    setBreakdownError("");
    try {
      const token = getAuthToken();
      const url = monthVal
        ? `${API_BASE_URL}/dashboard/expense-breakdown?month=${encodeURIComponent(monthVal)}`
        : `${API_BASE_URL}/dashboard/expense-breakdown`;

      const res = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (res.ok) {
        const result = await res.json();
        if (result && result.data) {
          setBreakdownData(result.data);
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        setBreakdownError(errData.message || `API error ${res.status}`);
      }
    } catch (err) {
      console.warn("Expense breakdown API fetch error:", err);
      setBreakdownError("Unable to reach expense breakdown API.");
    } finally {
      setBreakdownLoading(false);
    }
  };

  // Color mapping helper for category badges and progress bars
  const getCategoryColorClass = (colorName, index = 0) => {
    const COLOR_MAP = {
      purple: "bg-purple-500",
      emerald: "bg-emerald-500",
      green: "bg-emerald-500",
      blue: "bg-blue-500",
      indigo: "bg-indigo-500",
      amber: "bg-amber-500",
      yellow: "bg-amber-500",
      rose: "bg-rose-500",
      red: "bg-rose-500",
      cyan: "bg-cyan-500",
      orange: "bg-orange-500",
      pink: "bg-pink-500",
    };
    const FALLBACKS = [
      "bg-purple-500",
      "bg-emerald-500",
      "bg-blue-500",
      "bg-amber-500",
      "bg-rose-500",
      "bg-indigo-500",
      "bg-cyan-500",
    ];
    return COLOR_MAP[colorName?.toLowerCase()] || FALLBACKS[index % FALLBACKS.length];
  };

  // Fetch recent transactions from backend API
  const fetchRecentTransactions = async () => {
    setRecentLoading(true);
    setRecentError("");
    try {
      const token = getAuthToken();
      const res = await fetch(
        `${API_BASE_URL}/dashboard/recent-transactions?limit=5`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );
      if (res.ok) {
        const result = await res.json();
        const list = Array.isArray(result)
          ? result
          : result.data || result.transactions || [];
        setRecentTransactions(list);
        setTransactions(list);
        localStorage.setItem("app_transactions", JSON.stringify(list));
        return;
      } else {
        const errData = await res.json().catch(() => ({}));
        setRecentError(errData.message || `API error ${res.status}`);
      }
    } catch (e) {
      console.warn("Could not fetch remote recent transactions, falling back to local storage.", e);
      setRecentError("Unable to reach recent transactions API.");
    } finally {
      setRecentLoading(false);
    }
    const saved = localStorage.getItem("app_transactions");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setRecentTransactions(parsed);
        setTransactions(parsed);
      } catch (e) {
        console.error(e);
      }
    }
  };

  useEffect(() => {
    fetchDashboardSummary(selectedMonth);
    fetchExpenseBreakdown(selectedMonth);
  }, [selectedMonth]);

  useEffect(() => {
    fetchSpendingOverview(overviewMonths);
  }, [overviewMonths]);

  useEffect(() => {
    fetchRecentTransactions();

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

  const handlePrevMonth = () => {
    const [year, month] = selectedMonth.split("-").map(Number);
    const d = new Date(year, month - 2, 1);
    const newMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    setSelectedMonth(newMonth);
  };

  const handleNextMonth = () => {
    const [year, month] = selectedMonth.split("-").map(Number);
    const d = new Date(year, month, 1);
    const newMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    setSelectedMonth(newMonth);
  };

  const handleMonthChange = (e) => {
    if (e.target.value) {
      setSelectedMonth(e.target.value);
    }
  };

  const handleResetToCurrentMonth = () => {
    setSelectedMonth(getCurrentYearMonth());
  };

  const handleCurrencyChange = (e) => {
    const newSymbol = e.target.value;
    setCurrencySymbol(newSymbol);
    localStorage.setItem("app_currency", newSymbol);
    window.dispatchEvent(new Event("app_currency_changed"));
  };

  const handleAddIncomeSubmit = async (e) => {
    e.preventDefault();
    if (!incomeForm.amount || parseFloat(incomeForm.amount) <= 0) return;

    setSavingIncome(true);

    const newIncomeTx = {
      id: "tx-" + Date.now(),
      type: "income",
      amount: parseFloat(incomeForm.amount),
      category: incomeForm.category || "Income",
      date: incomeForm.date || new Date().toISOString().split("T")[0],
      description: incomeForm.description.trim() || "Monthly Salary / Income",
      account: incomeForm.account || "Checking Account",
      notes: "Added via Monthly Income button",
      createdAt: new Date().toISOString(),
    };

    // Post to API if backend is running
    try {
      const token = getAuthToken();
      await fetch(`${API_BASE_URL}/transactions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(newIncomeTx),
      });
    } catch (err) {
      console.warn("Backend API unreachable, saved locally.", err);
    }

    const updated = [newIncomeTx, ...transactions];
    setTransactions(updated);
    localStorage.setItem("app_transactions", JSON.stringify(updated));

    setSavingIncome(false);
    setShowIncomeModal(false);
    setSuccessToast(`Added ${currencySymbol}${parseFloat(incomeForm.amount).toFixed(2)} to Monthly Income!`);

    // Reset form
    setIncomeForm({
      amount: "",
      description: "",
      category: "Income",
      account: "Checking Account",
      date: new Date().toISOString().split("T")[0],
    });

    // Refresh summary, spending overview, expense breakdown & recent transactions
    fetchDashboardSummary(selectedMonth);
    fetchSpendingOverview(overviewMonths);
    fetchExpenseBreakdown(selectedMonth);
    fetchRecentTransactions();

    setTimeout(() => {
      setSuccessToast("");
    }, 4000);
  };

  // Helper to check if transaction date belongs to the current month
  const isCurrentMonth = (dateStr) => {
    if (!dateStr) return true;
    const now = new Date();
    const currentYYYYMM = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

    if (typeof dateStr === "string" && dateStr.startsWith(currentYYYYMM)) return true;
    if (typeof dateStr === "string" && (dateStr.toLowerCase().includes("today") || dateStr.toLowerCase().includes("yesterday"))) return true;

    try {
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) {
        return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
      }
    } catch (e) { }

    return true;
  };

  const currentMonthName = new Date().toLocaleString("en-US", { month: "long", year: "numeric" });
  const currentYearMonth = getCurrentYearMonth();

  // Calculate overall totals as fallback
  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const totalExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const netBalance = totalIncome - totalExpense;

  // Calculate monthly totals as fallback
  const monthlyTransactions = transactions.filter((t) => isCurrentMonth(t.date));
  const monthlyIncome = monthlyTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const monthlyExpense = monthlyTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Sidebar navigation */}
      <Sidebar />

      {/* Main Content */}
      <main className="min-h-screen pb-24 lg:ml-64 lg:pb-8">
        {/* Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 backdrop-blur-md px-4 py-4 sm:px-6 md:px-8">
          <div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Overview</h1>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              Welcome back, here's your financial snapshot.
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
              className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              <Bell size={20} />
            </button>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white shadow-sm sm:h-10 sm:w-10 sm:text-sm">
              SS
            </div>

            <MobileLogoutButton />
          </div>
        </header>

        {/* Dashboard Body */}
        <div className="p-4 sm:p-6 md:p-8 space-y-6">
          {/* Month Filter and Controls Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200/80">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 shadow-xs border border-indigo-100">
                <Calendar size={18} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm sm:text-base font-bold text-slate-900">
                    Summary Cards
                  </h2>
                  {summaryData?.period && (
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 border border-indigo-100/80">
                      {summaryData.period}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500">
                  Real-time summary breakdown synced with API
                </p>
              </div>
            </div>

            {/* Month Selector & Action Controls */}
            <div className="flex items-center flex-wrap gap-2">
              <div className="flex items-center rounded-xl border border-slate-200 bg-white shadow-xs p-1">
                <button
                  onClick={handlePrevMonth}
                  title="Previous Month"
                  aria-label="Previous Month"
                  className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
                >
                  <ChevronLeft size={16} />
                </button>

                <input
                  type="month"
                  value={selectedMonth}
                  onChange={handleMonthChange}
                  aria-label="Select Month"
                  className="px-2 py-1 text-xs font-bold text-slate-800 bg-transparent outline-none cursor-pointer border-0"
                />

                <button
                  onClick={handleNextMonth}
                  title="Next Month"
                  aria-label="Next Month"
                  className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
                >
                  <ChevronRight size={16} />
                </button>
              </div>

              {selectedMonth !== currentYearMonth && (
                <button
                  onClick={handleResetToCurrentMonth}
                  className="rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-700 px-3 py-1.5 text-xs font-semibold transition"
                >
                  Current Month
                </button>
              )}

              <button
                onClick={() => {
                  fetchDashboardSummary(selectedMonth);
                  fetchSpendingOverview(overviewMonths);
                  fetchExpenseBreakdown(selectedMonth);
                  fetchRecentTransactions();
                }}
                disabled={summaryLoading || overviewLoading || breakdownLoading || recentLoading}
                title="Refresh All Dashboard Data"
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition disabled:opacity-50"
              >
                <RefreshCw
                  size={13}
                  className={
                    summaryLoading || overviewLoading || breakdownLoading || recentLoading
                      ? "animate-spin text-indigo-600"
                      : "text-slate-500"
                  }
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            </div>
          </div>

          {/* API Error Notification if any */}
          {summaryError && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
              <AlertCircle size={16} className="shrink-0" />
              <span>{summaryError}</span>
            </div>
          )}

          {/* Main Financial Metrics Cards Grid */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 sm:gap-6">
            {/* Total Balance */}
            <div className="relative overflow-hidden rounded-2xl bg-slate-900 p-6 text-white shadow-md sm:col-span-2 md:col-span-1 transition-all">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-300 uppercase">
                  <Wallet size={18} className="text-indigo-400" />
                  Total Balance
                </div>
                {summaryLoading && <Loader2 size={14} className="animate-spin text-slate-400" />}
              </div>

              <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {summaryData?.total_balance?.formatted ? (
                  summaryData.total_balance.formatted
                ) : (
                  <>
                    {currencySymbol}
                    {netBalance.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </>
                )}
              </h2>

              <div
                className={`mt-4 flex items-center gap-1.5 text-xs font-medium ${
                  (summaryData?.total_balance?.is_positive ?? true)
                    ? "text-emerald-400"
                    : "text-rose-400"
                }`}
              >
                {(summaryData?.total_balance?.is_positive ?? true) ? (
                  <TrendingUp size={16} />
                ) : (
                  <TrendingDown size={16} />
                )}
                {summaryData?.total_balance?.change_label || "+0% vs last month"}
              </div>
            </div>

            {/* Monthly Total Income */}
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <ArrowDown size={14} />
                  </div>
                  Monthly Income
                </div>
                {summaryLoading && <Loader2 size={14} className="animate-spin text-slate-400" />}
              </div>

              <h2 className="mt-4 text-2xl font-bold text-emerald-600 sm:text-3xl">
                {summaryData?.monthly_income?.formatted ? (
                  summaryData.monthly_income.formatted
                ) : (
                  <>
                    +{currencySymbol}
                    {monthlyIncome.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </>
                )}
              </h2>

              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="text-[11px] font-medium text-slate-400">
                  {summaryData?.monthly_income?.subtitle ||
                    summaryData?.period ||
                    `For ${currentMonthName}`}
                </p>
                {summaryData?.monthly_income?.change_label && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      summaryData.monthly_income.is_positive
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                        : "bg-rose-50 text-rose-700 border border-rose-100"
                    }`}
                  >
                    {summaryData.monthly_income.is_positive ? (
                      <TrendingUp size={12} />
                    ) : (
                      <TrendingDown size={12} />
                    )}
                    {summaryData.monthly_income.change_label}
                  </span>
                )}
              </div>
            </div>

            {/* Monthly Total Expenses */}
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                    <ArrowUp size={14} />
                  </div>
                  Monthly Expenses
                </div>
                {summaryLoading && <Loader2 size={14} className="animate-spin text-slate-400" />}
              </div>

              <h2 className="mt-4 text-2xl font-bold text-rose-600 sm:text-3xl">
                {summaryData?.monthly_expenses?.formatted ? (
                  summaryData.monthly_expenses.formatted
                ) : (
                  <>
                    -{currencySymbol}
                    {monthlyExpense.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </>
                )}
              </h2>

              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="text-[11px] font-medium text-slate-400">
                  {summaryData?.monthly_expenses?.subtitle ||
                    summaryData?.period ||
                    `For ${currentMonthName}`}
                </p>
                {summaryData?.monthly_expenses?.change_label && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      summaryData.monthly_expenses.is_positive
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                        : "bg-rose-50 text-rose-700 border border-rose-100"
                    }`}
                  >
                    {summaryData.monthly_expenses.is_positive ? (
                      <TrendingUp size={12} />
                    ) : (
                      <TrendingDown size={12} />
                    )}
                    {summaryData.monthly_expenses.change_label}
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* Financial Performance & Analysis Section */}
          <section className="mt-8">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                  Financial Performance Analysis
                </h2>
                <p className="text-xs text-slate-500">
                  Overview of monthly income, expenses, and category breakdown
                </p>
              </div>
              <Link
                to="/analysis"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:underline sm:text-sm"
              >
                Full Analysis Report →
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
              {/* Spending Overview Chart */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm xl:col-span-2">
                <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                        Spending Overview
                      </h3>
                      {overviewLoading && (
                        <Loader2 size={14} className="animate-spin text-slate-400" />
                      )}
                    </div>
                    <p className="text-xs text-slate-400">Monthly income vs expenses comparison</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {/* Timeframe pill switcher */}
                    <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold">
                      <button
                        onClick={() => setOverviewMonths(6)}
                        className={`rounded-md px-2.5 py-1 transition ${
                          overviewMonths === 6
                            ? "bg-white text-indigo-600 shadow-xs font-bold"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        6 Months
                      </button>
                      <button
                        onClick={() => setOverviewMonths(12)}
                        className={`rounded-md px-2.5 py-1 transition ${
                          overviewMonths === 12
                            ? "bg-white text-indigo-600 shadow-xs font-bold"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        12 Months
                      </button>
                    </div>

                    <div className="flex gap-4 text-xs font-semibold">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                        Income
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                        Expenses
                      </span>
                    </div>
                  </div>
                </div>

                {/* Summary metrics strip inside chart */}
                {overviewData?.summary && (
                  <div className="mb-5 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 border border-slate-100 text-center">
                    <div>
                      <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                        Total Income
                      </p>
                      <p className="text-xs sm:text-sm font-bold text-emerald-600">
                        +{overviewData.summary.currency || currencySymbol}
                        {Number(overviewData.summary.total_income || 0).toLocaleString()}
                      </p>
                    </div>
                    <div className="border-x border-slate-200">
                      <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                        Total Expenses
                      </p>
                      <p className="text-xs sm:text-sm font-bold text-rose-600">
                        -{overviewData.summary.currency || currencySymbol}
                        {Number(overviewData.summary.total_expenses || 0).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                        Net Savings
                      </p>
                      <p
                        className={`text-xs sm:text-sm font-bold ${
                          (overviewData.summary.net_savings || 0) >= 0
                            ? "text-indigo-600"
                            : "text-rose-600"
                        }`}
                      >
                        {(overviewData.summary.net_savings || 0) >= 0 ? "+" : ""}
                        {overviewData.summary.currency || currencySymbol}
                        {Number(overviewData.summary.net_savings || 0).toLocaleString()}
                      </p>
                    </div>
                  </div>
                )}

                {/* API Error Notification for Spending Overview */}
                {overviewError && (
                  <div className="mb-4 rounded-lg bg-rose-50 border border-rose-200 p-2 text-xs text-rose-600">
                    {overviewError}
                  </div>
                )}

                {/* Dynamic Chart Bars */}
                <div className="overflow-x-auto pb-2">
                  <div className="min-w-[380px]">
                    <div className="flex h-56 items-end justify-around gap-2 sm:gap-3 border-b border-slate-200 px-2 pb-1">
                      {(overviewData?.chart_data && overviewData.chart_data.length > 0
                        ? overviewData.chart_data
                        : [
                            { month: "Jan", month_key: "2026-01", year: "2026", income: 0, expenses: 0, net_savings: 0 },
                            { month: "Feb", month_key: "2026-02", year: "2026", income: 0, expenses: 0, net_savings: 0 },
                            { month: "Mar", month_key: "2026-03", year: "2026", income: 0, expenses: 0, net_savings: 0 },
                            { month: "Apr", month_key: "2026-04", year: "2026", income: 0, expenses: 0, net_savings: 0 },
                            { month: "May", month_key: "2026-05", year: "2026", income: 0, expenses: 0, net_savings: 0 },
                            { month: "Jun", month_key: "2026-06", year: "2026", income: 0, expenses: 0, net_savings: 0 },
                          ]
                      ).map((item) => {
                        const allValues = (overviewData?.chart_data || []).flatMap((d) => [
                          Number(d.income || 0),
                          Number(d.expenses || 0),
                        ]);
                        const maxVal = Math.max(...allValues, 1000);
                        const incomeHeight =
                          item.income > 0
                            ? Math.max(6, Math.min(100, Math.round((item.income / maxVal) * 100)))
                            : 4;
                        const expenseHeight =
                          item.expenses > 0
                            ? Math.max(6, Math.min(100, Math.round((item.expenses / maxVal) * 100)))
                            : 4;
                        const isSelected = selectedMonth === item.month_key;

                        return (
                          <div
                            key={item.month_key || item.month}
                            onClick={() => item.month_key && setSelectedMonth(item.month_key)}
                            title={`${item.month} ${item.year}\nIncome: ${overviewData?.summary?.currency || currencySymbol}${item.income.toLocaleString()}\nExpenses: ${overviewData?.summary?.currency || currencySymbol}${item.expenses.toLocaleString()}\nNet: ${overviewData?.summary?.currency || currencySymbol}${item.net_savings.toLocaleString()}\n(Click to select month in overview)`}
                            className={`group flex h-full flex-1 flex-col items-center justify-end cursor-pointer rounded-lg p-1 transition ${
                              isSelected
                                ? "bg-indigo-50/70 ring-1 ring-indigo-300"
                                : "hover:bg-slate-50"
                            }`}
                          >
                            <div className="flex h-full w-full items-end justify-center gap-1">
                              <div
                                className="w-3 sm:w-4 md:w-5 rounded-t-md bg-emerald-500 transition-all group-hover:bg-emerald-600 shadow-xs"
                                style={{ height: `${incomeHeight}%` }}
                              />
                              <div
                                className="w-3 sm:w-4 md:w-5 rounded-t-md bg-rose-400 transition-all group-hover:bg-rose-500 shadow-xs"
                                style={{ height: `${expenseHeight}%` }}
                              />
                            </div>
                            <div className="mt-2 text-center">
                              <span
                                className={`block text-[11px] font-semibold ${
                                  isSelected ? "text-indigo-600 font-bold" : "text-slate-500"
                                }`}
                              >
                                {item.month}
                              </span>
                              {overviewMonths === 12 && item.year && (
                                <span className="block text-[9px] text-slate-400 leading-none">
                                  '{item.year.slice(-2)}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Expense Breakdown Card */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                        Expense Breakdown
                      </h3>
                      {breakdownLoading && (
                        <Loader2 size={14} className="animate-spin text-slate-400" />
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {breakdownData?.period
                        ? `Top spending for ${breakdownData.period}`
                        : "Top spending categories"}
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {breakdownData?.categories?.length || 0} Categories
                  </span>
                </div>

                {/* API Error Notification */}
                {breakdownError && (
                  <div className="mt-3 rounded-lg bg-rose-50 border border-rose-200 p-2 text-xs text-rose-600">
                    {breakdownError}
                  </div>
                )}

                {/* Donut graphic */}
                <div className="my-5 flex justify-center">
                  <div className="relative flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-tr from-purple-500 via-rose-500 to-amber-500 p-2.5 shadow-inner">
                    <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-white shadow-sm p-1 text-center">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                        Total
                      </span>
                      <strong className="text-sm font-extrabold text-slate-900 truncate max-w-[95px]">
                        {breakdownData?.formatted_total ? (
                          breakdownData.formatted_total
                        ) : (
                          <>
                            {currencySymbol}
                            {Number(breakdownData?.total_expenses ?? totalExpense).toLocaleString(
                              "en-US",
                              { minimumFractionDigits: 0, maximumFractionDigits: 0 }
                            )}
                          </>
                        )}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Categories list */}
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                  {breakdownData?.categories && breakdownData.categories.length > 0 ? (
                    breakdownData.categories.map((exp, idx) => {
                      const colorClass = getCategoryColorClass(exp.color, idx);
                      return (
                        <div key={exp.category_id || exp.name} className="group">
                          <div className="mb-1 flex items-center justify-between text-xs">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className={`h-2 w-2 rounded-full shrink-0 ${colorClass}`} />
                              <span className="font-semibold text-slate-700 truncate" title={exp.name}>
                                {exp.name}
                              </span>
                              {exp.tx_count > 0 && (
                                <span className="text-[10px] text-slate-400 shrink-0">
                                  ({exp.tx_count})
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-[11px] font-medium text-slate-400">
                                {exp.percentage}%
                              </span>
                              <strong className="font-bold text-slate-900">
                                {exp.formatted ||
                                  `${breakdownData?.currency || currencySymbol}${Number(
                                    exp.amount || 0
                                  ).toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
                              </strong>
                            </div>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${colorClass}`}
                              style={{ width: `${Math.min(100, Math.max(3, exp.percentage))}%` }}
                            />
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="py-8 text-center text-xs text-slate-400">
                      No expenses recorded for this period.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Recent Transactions Section */}
          <section className="mt-8 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
              <div className="flex items-center gap-2">
                <Database size={18} className="text-indigo-600" />
                <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                  Recent Transactions
                </h2>
                {recentLoading && (
                  <Loader2 size={14} className="animate-spin text-slate-400" />
                )}
              </div>

              <Link
                to="/transactions"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:underline sm:text-sm"
              >
                View All Transactions →
              </Link>
            </div>

            {/* Error message if any */}
            {recentError && (
              <div className="m-4 rounded-lg bg-rose-50 border border-rose-200 p-2.5 text-xs text-rose-600">
                {recentError}
              </div>
            )}

            {/* List */}
            <div className="divide-y divide-slate-100">
              {(recentTransactions.length > 0 ? recentTransactions : transactions).length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  No transaction entries found yet.
                </div>
              ) : (
                (recentTransactions.length > 0 ? recentTransactions : transactions).slice(0, 5).map((item) => {
                  const isIncome = item.type === "income";
                  const categoryName = item.category_name || item.category || "Uncategorized";

                  return (
                    <div
                      key={item.id || item.description || Math.random()}
                      className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 hover:bg-slate-50/60 transition-colors"
                    >
                      {/* Icon & Detail */}
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                            isIncome
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-rose-100 text-rose-700"
                          }`}
                        >
                          {isIncome ? (
                            <ArrowDownCircle size={20} />
                          ) : (
                            <ArrowUpCircle size={20} />
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 leading-snug truncate">
                            {item.description || item.name || categoryName}
                          </p>
                          <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5 mt-0.5">
                            <span className="font-medium text-slate-700">
                              {categoryName}
                            </span>
                            {item.account_title && (
                              <>
                                <span className="text-slate-300">•</span>
                                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                                  {item.account_title}
                                  {item.account_type ? ` (${item.account_type})` : ""}
                                </span>
                              </>
                            )}
                            <span className="text-slate-300">•</span>
                            <span>{item.date}</span>
                            {item.note && (
                              <>
                                <span className="text-slate-300">•</span>
                                <span className="text-slate-400 italic truncate max-w-[150px]">
                                  "{item.note}"
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Amount & Status */}
                      <div className="flex items-center justify-between sm:flex-col sm:items-end shrink-0">
                        <p
                          className={`text-sm font-bold sm:text-base ${
                            isIncome ? "text-emerald-600" : "text-slate-900"
                          }`}
                        >
                          {item.formatted_amount ? (
                            item.formatted_amount
                          ) : (
                            <>
                              {isIncome ? "+" : "-"}
                              {currencySymbol}
                              {Number(item.amount || 0).toLocaleString("en-US", {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </>
                          )}
                        </p>
                        <span className="text-[11px] font-medium text-slate-400 capitalize">
                          {item.account_type ? `${item.account_type} account` : "Cleared"}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>
      </main>

      {/* Mobile navigation */}
      <MobileNav />
    </div>
  );
}

export default Dashboard;


