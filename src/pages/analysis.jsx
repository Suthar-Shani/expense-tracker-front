import React, { useState, useEffect, useMemo } from "react";
import Sidebar from "../components/Sidebar";
import MobileNav from "../components/MobileNav";
import MobileLogoutButton from "../components/MobileLogoutButton";
import { API_BASE_URL } from "../config/api";
import {
  Bell,
  TrendingUp,
  TrendingDown,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  ChartNoAxesCombined,
  Globe,
  RefreshCw,
  AlertCircle,
  Loader2,
  Calendar,
  Film,
  HeartPulse,
  Utensils,
  Car,
  Zap,
  ShoppingBag,
  Home,
  Briefcase,
  GraduationCap,
  Plane,
  Gift,
  Coffee,
  Smartphone,
  Tag,
  PiggyBank,
  CheckCircle2,
  Info,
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

const DEFAULT_TIMEFRAMES = [
  { key: "this_month", label: "This Month" },
  { key: "last_month", label: "Last Month" },
  { key: "last_3_months", label: "Last 3 Months" },
  { key: "this_year", label: "This Year" },
];

const ICON_MAP = {
  Film,
  HeartPulse,
  Utensils,
  Car,
  Zap,
  ShoppingBag,
  Home,
  Briefcase,
  GraduationCap,
  Plane,
  Gift,
  Coffee,
  Smartphone,
  Tag,
  PiggyBank,
  Wallet,
};

function Analysis() {
  const [currencySymbol, setCurrencySymbol] = useState(
    localStorage.getItem("app_currency") || "$"
  );
  const [selectedTimeframe, setSelectedTimeframe] = useState("last_3_months");
  const [performanceData, setPerformanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeChartIndex, setActiveChartIndex] = useState(null);

  const getAuthToken = () => {
    return localStorage.getItem("authToken") || DEFAULT_AUTH_TOKEN;
  };

  // Sync currency from local storage & events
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

  // Fetch Financial Performance from backend API
  const fetchFinancialPerformance = async (timeframeKey = selectedTimeframe) => {
    setLoading(true);
    setError("");
    try {
      const token = getAuthToken();
      const url = `${API_BASE_URL}/dashboard/financial-performance?timeframe=${encodeURIComponent(
        timeframeKey
      )}`;

      const res = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (res.ok) {
        const result = await res.json();
        if (result?.status === "success" && result?.data) {
          setPerformanceData(result.data);
        } else {
          setError(result?.message || "Failed to load financial performance");
        }
      } else {
        const errJson = await res.json().catch(() => ({}));
        setError(errJson?.message || `API Error (${res.status})`);
      }
    } catch (err) {
      console.error("Financial performance fetch error:", err);
      setError("Unable to connect to the backend server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFinancialPerformance(selectedTimeframe);
  }, [selectedTimeframe]);

  // Format monetary value with current currency symbol
  const formatAmount = (val) => {
    const num = typeof val === "number" ? val : parseFloat(val) || 0;
    return `${currencySymbol}${num.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const header = performanceData?.header;
  const kpis = performanceData?.kpis;
  const spendingOverview = performanceData?.spending_overview;
  const expenseBreakdown = performanceData?.expense_breakdown;
  const monthlyAverages = performanceData?.monthly_averages;

  const timeframeOptions =
    header?.available_timeframes && header.available_timeframes.length > 0
      ? header.available_timeframes
      : DEFAULT_TIMEFRAMES;

  // Compute maximum chart value to scale bars proportionally
  const chartMaxVal = useMemo(() => {
    if (!spendingOverview?.chart_data?.length) return 100;
    const max = Math.max(
      ...spendingOverview.chart_data.map((d) =>
        Math.max(Number(d.income || 0), Number(d.expenses || 0))
      ),
      100
    );
    return max;
  }, [spendingOverview]);

  // Donut chart representation colors for expense breakdown
  const donutBackground = useMemo(() => {
    const categories = expenseBreakdown?.categories || [];
    if (categories.length === 0) return "conic-gradient(#e2e8f0 0% 100%)";

    let currentAngle = 0;
    const slices = categories.map((cat) => {
      const start = currentAngle;
      const end = currentAngle + (Number(cat.percentage) || 0);
      currentAngle = end;
      return `${cat.color_hex || "#8B5CF6"} ${start}% ${end}%`;
    });

    if (currentAngle < 100) {
      slices.push(`#e2e8f0 ${currentAngle}% 100%`);
    }

    return `conic-gradient(${slices.join(", ")})`;
  }, [expenseBreakdown]);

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
              Analysis
            </h1>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              Deep dive into your cash flows and budget breakdown.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Currency Selector */}
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">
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
              aria-label="Refresh analysis data"
              onClick={() => fetchFinancialPerformance(selectedTimeframe)}
              disabled={loading}
              className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
              title="Refresh Data"
            >
              <RefreshCw
                size={18}
                className={`${loading ? "animate-spin text-indigo-600" : ""}`}
              />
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

        {/* Content Body */}
        <section className="p-4 sm:p-6 md:p-8">
          {/* Controls Bar & Timeframe Filters */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center justify-between">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                  {header?.title || "Financial Performance"}
                </h2>
                {loading && (
                  <span className="flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-600 animate-pulse">
                    <Loader2 size={12} className="animate-spin" />
                    Updating...
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 sm:text-sm">
                {header?.subtitle || "Overview for selected timeframe"}
                {header?.timeframe_label && (
                  <span className="ml-1.5 font-medium text-slate-700">
                    • {header.timeframe_label}
                  </span>
                )}
              </p>
            </div>

            {/* Timeframe Selector Pills / Dropdown */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <select
                  value={selectedTimeframe}
                  onChange={(e) => setSelectedTimeframe(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 outline-none shadow-sm transition hover:border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 cursor-pointer"
                >
                  {timeframeOptions.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {header?.prior_period_label && (
                <span className="hidden xl:inline-block rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                  {header.prior_period_label}
                </span>
              )}
            </div>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-6 flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 shadow-sm">
              <div className="flex items-center gap-2">
                <AlertCircle size={18} className="text-rose-500 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                onClick={() => fetchFinancialPerformance(selectedTimeframe)}
                className="rounded-lg bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-200 transition"
              >
                Retry
              </button>
            </div>
          )}

          {/* Summary Cards Grid (KPIs) */}
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* 1. Total Income */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                  <TrendingUp size={20} />
                </div>
                {kpis?.total_income ? (
                  <span
                    className={`flex items-center gap-0.5 text-xs font-bold ${
                      kpis.total_income.is_positive
                        ? "text-emerald-600"
                        : "text-rose-600"
                    }`}
                  >
                    {kpis.total_income.is_positive ? (
                      <ArrowUpRight size={15} />
                    ) : (
                      <ArrowDownRight size={15} />
                    )}
                    {kpis.total_income.change_label ||
                      `${kpis.total_income.change_percentage}%`}
                  </span>
                ) : (
                  <span className="h-4 w-12 rounded bg-slate-100 animate-pulse" />
                )}
              </div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {kpis?.total_income?.title || "TOTAL INCOME"}
              </p>
              <h3 className="mt-1 text-2xl font-extrabold text-slate-900">
                {loading && !performanceData ? (
                  <span className="inline-block h-8 w-28 rounded bg-slate-100 animate-pulse" />
                ) : (
                  formatAmount(kpis?.total_income?.amount || 0)
                )}
              </h3>
              {kpis?.total_income?.period_label && (
                <p className="mt-1.5 text-[11px] font-medium text-slate-400">
                  {kpis.total_income.period_label}
                </p>
              )}
            </div>

            {/* 2. Total Expenses */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                  <TrendingDown size={20} />
                </div>
                {kpis?.total_expenses ? (
                  <span
                    className={`flex items-center gap-0.5 text-xs font-bold ${
                      kpis.total_expenses.is_positive
                        ? "text-emerald-600"
                        : "text-rose-600"
                    }`}
                  >
                    {kpis.total_expenses.trend === "up" ? (
                      <ArrowUpRight size={15} />
                    ) : (
                      <ArrowDownRight size={15} />
                    )}
                    {kpis.total_expenses.change_label ||
                      `${kpis.total_expenses.change_percentage}%`}
                  </span>
                ) : (
                  <span className="h-4 w-12 rounded bg-slate-100 animate-pulse" />
                )}
              </div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {kpis?.total_expenses?.title || "TOTAL EXPENSES"}
              </p>
              <h3 className="mt-1 text-2xl font-extrabold text-slate-900">
                {loading && !performanceData ? (
                  <span className="inline-block h-8 w-28 rounded bg-slate-100 animate-pulse" />
                ) : (
                  formatAmount(kpis?.total_expenses?.amount || 0)
                )}
              </h3>
              {kpis?.total_expenses?.period_label && (
                <p className="mt-1.5 text-[11px] font-medium text-slate-400">
                  {kpis.total_expenses.period_label}
                </p>
              )}
            </div>

            {/* 3. Net Savings */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                  <Wallet size={20} />
                </div>
                {kpis?.net_savings ? (
                  <span
                    className={`text-xs font-bold ${
                      kpis.net_savings.is_positive
                        ? "text-blue-600"
                        : "text-rose-600"
                    }`}
                  >
                    {kpis.net_savings.formatted_percentage ||
                      `${kpis.net_savings.percentage}%`}
                  </span>
                ) : (
                  <span className="h-4 w-10 rounded bg-slate-100 animate-pulse" />
                )}
              </div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {kpis?.net_savings?.title || "NET SAVINGS"}
              </p>
              <h3 className="mt-1 text-2xl font-extrabold text-slate-900">
                {loading && !performanceData ? (
                  <span className="inline-block h-8 w-28 rounded bg-slate-100 animate-pulse" />
                ) : (
                  formatAmount(kpis?.net_savings?.amount || 0)
                )}
              </h3>
              <p className="mt-1.5 text-[11px] font-medium text-slate-400">
                {kpis?.net_savings?.is_positive
                  ? "Surplus retained"
                  : "Deficit incurred"}
              </p>
            </div>

            {/* 4. Savings Rate */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 text-purple-600">
                  <ChartNoAxesCombined size={20} />
                </div>
                {kpis?.savings_rate?.change_label && (
                  <span
                    className={`text-xs font-bold ${
                      kpis.savings_rate.is_positive
                        ? "text-purple-600"
                        : "text-rose-600"
                    }`}
                  >
                    {kpis.savings_rate.change_label}
                  </span>
                )}
              </div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {kpis?.savings_rate?.title || "SAVINGS RATE"}
              </p>
              <h3 className="mt-1 text-2xl font-extrabold text-slate-900">
                {loading && !performanceData ? (
                  <span className="inline-block h-8 w-20 rounded bg-slate-100 animate-pulse" />
                ) : (
                  kpis?.savings_rate?.formatted ||
                  `${kpis?.savings_rate?.rate || 0}%`
                )}
              </h3>
              <p className="mt-1.5 text-[11px] font-medium text-slate-400">
                of total gross income
              </p>
            </div>
          </div>

          {/* Charts & Breakdown Grid */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            {/* Spending Overview Bar Chart */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm xl:col-span-2">
              <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                    {spendingOverview?.title || "Spending Overview"}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {spendingOverview?.subtitle ||
                      "Monthly income vs expenses comparison"}
                  </p>
                </div>

                {/* Dynamic Legends */}
                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-md bg-[#10B981]" />
                    Income
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-md bg-[#F43F5E]" />
                    Expenses
                  </span>
                  {spendingOverview?.summary && (
                    <span className="hidden sm:inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      {spendingOverview.summary.months_count} Months
                    </span>
                  )}
                </div>
              </div>

              {/* Responsive Chart Container */}
              <div className="relative overflow-x-auto pb-2">
                <div className="min-w-[420px]">
                  {/* Chart Area with Background Lines */}
                  <div className="relative flex h-64 items-end justify-around gap-2 border-b border-slate-200 px-3 pb-1">
                    {/* Background grid lines */}
                    <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-40">
                      <div className="border-b border-dashed border-slate-200 w-full" />
                      <div className="border-b border-dashed border-slate-200 w-full" />
                      <div className="border-b border-dashed border-slate-200 w-full" />
                      <div className="border-b border-dashed border-slate-200 w-full" />
                    </div>

                    {spendingOverview?.chart_data &&
                    spendingOverview.chart_data.length > 0 ? (
                      spendingOverview.chart_data.map((item, idx) => {
                        const incomeVal = Number(item.income || 0);
                        const expenseVal = Number(item.expenses || 0);

                        // Scale heights accurately
                        const incomePct =
                          incomeVal > 0
                            ? Math.max(
                                Math.round((incomeVal / chartMaxVal) * 100),
                                4
                              )
                            : 0;

                        const expensePct =
                          expenseVal > 0
                            ? Math.max(
                                Math.round((expenseVal / chartMaxVal) * 100),
                                4
                              )
                            : 0;

                        const isHovered = activeChartIndex === idx;

                        return (
                          <div
                            key={item.month_key || idx}
                            className={`group relative flex h-full flex-1 flex-col items-center justify-end rounded-lg px-1 transition-all ${
                              isHovered ? "bg-slate-50/80" : ""
                            }`}
                            onMouseEnter={() => setActiveChartIndex(idx)}
                            onMouseLeave={() => setActiveChartIndex(null)}
                          >
                            {/* Hover Tooltip Popup */}
                            {isHovered && (
                              <div className="absolute bottom-[105%] z-20 whitespace-nowrap rounded-xl bg-slate-900 px-3 py-2 text-xs text-white shadow-xl">
                                <p className="font-bold border-b border-slate-800 pb-1 mb-1 text-slate-200">
                                  {item.month} {item.year}
                                </p>
                                <div className="space-y-0.5 text-[11px]">
                                  <div className="flex items-center justify-between gap-3 text-emerald-400">
                                    <span>Income:</span>
                                    <span className="font-mono font-bold">
                                      {formatAmount(incomeVal)}
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between gap-3 text-rose-400">
                                    <span>Expense:</span>
                                    <span className="font-mono font-bold">
                                      {formatAmount(expenseVal)}
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between gap-3 text-blue-300 pt-0.5 border-t border-slate-800">
                                    <span>Net Savings:</span>
                                    <span className="font-mono font-bold">
                                      {formatAmount(item.net_savings || 0)}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Dual Bars */}
                            <div className="flex h-full w-full items-end justify-center gap-1.5 sm:gap-2">
                              {/* Income Bar */}
                              <div
                                className="w-3.5 sm:w-5 md:w-6 rounded-t-md bg-[#10B981] transition-all duration-300 hover:brightness-110"
                                style={{ height: `${incomePct}%` }}
                                title={`Income: ${formatAmount(incomeVal)}`}
                              />
                              {/* Expense Bar */}
                              <div
                                className="w-3.5 sm:w-5 md:w-6 rounded-t-md bg-[#F43F5E] transition-all duration-300 hover:brightness-110"
                                style={{ height: `${expensePct}%` }}
                                title={`Expense: ${formatAmount(expenseVal)}`}
                              />
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-sm text-slate-400">
                        {loading ? "Loading chart data..." : "No chart data available"}
                      </div>
                    )}
                  </div>

                  {/* Month Labels */}
                  <div className="mt-3 flex justify-around text-xs font-semibold text-slate-500">
                    {spendingOverview?.chart_data?.map((item, idx) => (
                      <span
                        key={item.month_key || idx}
                        className={`text-center transition-colors ${
                          activeChartIndex === idx
                            ? "text-indigo-600 font-bold"
                            : ""
                        }`}
                      >
                        {item.month}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Chart Summary Footnote */}
              {spendingOverview?.summary && (
                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center sm:text-left sm:flex sm:items-center sm:justify-around border border-slate-100">
                  <div>
                    <span className="text-[11px] font-medium text-slate-400">
                      Total Income
                    </span>
                    <p className="text-sm font-bold text-emerald-600">
                      {formatAmount(spendingOverview.summary.total_income)}
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] font-medium text-slate-400">
                      Total Expenses
                    </span>
                    <p className="text-sm font-bold text-rose-600">
                      {formatAmount(spendingOverview.summary.total_expenses)}
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] font-medium text-slate-400">
                      Net Accumulated
                    </span>
                    <p className="text-sm font-bold text-slate-900">
                      {formatAmount(spendingOverview.summary.net_savings)}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Expense Breakdown */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                    {expenseBreakdown?.title || "Expense Breakdown"}
                  </h3>
                  {expenseBreakdown?.timeframe && (
                    <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 rounded-md px-2 py-0.5">
                      {header?.selected_timeframe || selectedTimeframe}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-slate-400">
                  {expenseBreakdown?.subtitle || "Top spending categories"}
                </p>

                {/* Donut representation */}
                <div className="my-6 flex justify-center">
                  <div
                    className="relative flex h-40 w-40 items-center justify-center rounded-full p-3.5 shadow-md transition-transform hover:scale-105"
                    style={{ background: donutBackground }}
                  >
                    <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-white shadow-inner p-2 text-center">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                        Total
                      </span>
                      <strong className="text-sm sm:text-base font-extrabold text-slate-900 leading-tight">
                        {formatAmount(expenseBreakdown?.total_expenses || 0)}
                      </strong>
                      <span className="text-[9px] font-medium text-slate-400">
                        {expenseBreakdown?.categories?.length || 0} categories
                      </span>
                    </div>
                  </div>
                </div>

                {/* Category Progress Bars */}
                <div className="space-y-4">
                  {expenseBreakdown?.categories &&
                  expenseBreakdown.categories.length > 0 ? (
                    expenseBreakdown.categories.map((category) => {
                      const IconComponent =
                        ICON_MAP[category.iconName] || Tag;
                      const catColor = category.color_hex || "#8B5CF6";

                      return (
                        <div key={category.category_id || category.name}>
                          <div className="mb-1.5 flex items-center justify-between text-xs sm:text-sm">
                            <div className="flex items-center gap-2">
                              <div
                                className="flex h-6 w-6 items-center justify-center rounded-lg text-white shadow-xs"
                                style={{ backgroundColor: catColor }}
                              >
                                <IconComponent size={13} />
                              </div>
                              <span className="font-medium text-slate-700">
                                {category.name}
                              </span>
                              {category.tx_count && (
                                <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                                  {category.tx_count} tx
                                </span>
                              )}
                            </div>
                            <div className="text-right">
                              <strong className="font-bold text-slate-900">
                                {formatAmount(category.amount)}
                              </strong>
                              <span className="ml-1 text-[11px] font-medium text-slate-400">
                                ({category.percentage}%)
                              </span>
                            </div>
                          </div>

                          {/* Progress bar */}
                          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${Math.min(
                                  Number(category.percentage || 0),
                                  100
                                )}%`,
                                backgroundColor: catColor,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="py-6 text-center text-xs text-slate-400">
                      No expenses logged for this timeframe.
                    </div>
                  )}
                </div>
              </div>

              {/* Footnote */}
              <div className="mt-4 pt-3 border-t border-slate-100 text-center">
                <p className="text-[11px] text-slate-400">
                  Data updated dynamically from backend transactions
                </p>
              </div>
            </div>
          </div>

          {/* Monthly Performance Averages */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
            <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                  {monthlyAverages?.title || "Monthly Averages"}
                </h3>
                <p className="text-xs text-slate-400">
                  {monthlyAverages?.subtitle ||
                    "Historical monthly trends and indicators"}
                </p>
              </div>
              {monthlyAverages?.months_analyzed && (
                <span className="self-start sm:self-auto rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                  Analyzed across {monthlyAverages.months_analyzed} months
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {/* Avg Income */}
              <div className="rounded-xl bg-slate-50 p-4 border border-slate-100 transition hover:border-slate-200">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {monthlyAverages?.avg_monthly_income?.title ||
                    "Avg Monthly Income"}
                </p>
                <h4 className="mt-1 text-xl font-extrabold text-slate-900">
                  {formatAmount(
                    monthlyAverages?.avg_monthly_income?.amount || 0
                  )}
                </h4>
                {monthlyAverages?.avg_monthly_income?.change_label && (
                  <p
                    className={`mt-2 flex items-center gap-1 text-xs font-bold ${
                      monthlyAverages.avg_monthly_income.is_positive
                        ? "text-emerald-600"
                        : "text-rose-600"
                    }`}
                  >
                    {monthlyAverages.avg_monthly_income.change_label}
                  </p>
                )}
              </div>

              {/* Avg Expenses */}
              <div className="rounded-xl bg-slate-50 p-4 border border-slate-100 transition hover:border-slate-200">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {monthlyAverages?.avg_monthly_expenses?.title ||
                    "Avg Monthly Expenses"}
                </p>
                <h4 className="mt-1 text-xl font-extrabold text-slate-900">
                  {formatAmount(
                    monthlyAverages?.avg_monthly_expenses?.amount || 0
                  )}
                </h4>
                {monthlyAverages?.avg_monthly_expenses?.change_label && (
                  <p
                    className={`mt-2 flex items-center gap-1 text-xs font-bold ${
                      monthlyAverages.avg_monthly_expenses.is_positive
                        ? "text-emerald-600"
                        : "text-rose-500"
                    }`}
                  >
                    {monthlyAverages.avg_monthly_expenses.change_label}
                  </p>
                )}
              </div>

              {/* Avg Savings */}
              <div className="rounded-xl bg-slate-50 p-4 border border-slate-100 transition hover:border-slate-200">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {monthlyAverages?.avg_monthly_savings?.title ||
                    "Avg Monthly Savings"}
                </p>
                <h4 className="mt-1 text-xl font-extrabold text-slate-900">
                  {formatAmount(
                    monthlyAverages?.avg_monthly_savings?.amount || 0
                  )}
                </h4>
                {monthlyAverages?.avg_monthly_savings?.change_label && (
                  <p
                    className={`mt-2 flex items-center gap-1 text-xs font-bold ${
                      monthlyAverages.avg_monthly_savings.is_positive
                        ? "text-emerald-600"
                        : "text-rose-600"
                    }`}
                  >
                    {monthlyAverages.avg_monthly_savings.change_label}
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Mobile Navigation */}
      <MobileNav />
    </div>
  );
}

export default Analysis;