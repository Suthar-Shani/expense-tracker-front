import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/login";
import Register from "./pages/Register";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import Transaction from "./pages/transactions";
import Categories from "./pages/categories";
import Analysis from "./pages/analysis";
import Accounts from "./pages/account";
import AiAssistant from "./components/AiAssistant";

/**
 * ProtectedRoute Component
 * Restricts access to authenticated users only.
 * Redirects unauthenticated users to /login.
 */
function ProtectedRoute({ children }) {
  const isAuthenticated = !!(
    localStorage.getItem("authToken") || localStorage.getItem("user")
  );

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

/**
 * PublicRoute / GuestRoute Component
 * Restricts access to unauthenticated users only.
 * Prevents authenticated users from returning to /login or /register.
 */
function PublicRoute({ children }) {
  const isAuthenticated = !!(
    localStorage.getItem("authToken") || localStorage.getItem("user")
  );

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Default route redirects based on auth */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Public / Guest Routes (Locked once user is logged in) */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />
        <Route
          path="/signup"
          element={<Navigate to="/register" replace />}
        />
        <Route
          path="/reset-password"
          element={
            <PublicRoute>
              <ResetPassword />
            </PublicRoute>
          }
        />

        {/* Protected Routes (Requires login) */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/transactions"
          element={
            <ProtectedRoute>
              <Transaction />
            </ProtectedRoute>
          }
        />
        <Route
          path="/categories"
          element={
            <ProtectedRoute>
              <Categories />
            </ProtectedRoute>
          }
        />
        <Route
          path="/analysis"
          element={
            <ProtectedRoute>
              <Analysis />
            </ProtectedRoute>
          }
        />
        <Route
          path="/accounts"
          element={
            <ProtectedRoute>
              <Accounts />
            </ProtectedRoute>
          }
        />

        {/* Catch-all fallback */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      <AiAssistant />
    </BrowserRouter>
  );
}

export default App;
