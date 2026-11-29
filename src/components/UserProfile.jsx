import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config/api";
import {
  User,
  Mail,
  Lock,
  LogOut,
  Camera,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Pencil,
  Eye,
  EyeOff,
  ShieldCheck
} from "lucide-react";

export function getInitials(name) {
  if (!name || typeof name !== "string") return "SS";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return "SS";
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function UserProfile() {
  const navigate = useNavigate();
  const menuRef = useRef(null);
  const fileInputRef = useRef(null);

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // User Profile State
  const [userProfile, setUserProfile] = useState(() => {
    const storedUser = localStorage.getItem("user") || "Shani Suthar";
    const storedEmail = localStorage.getItem("user_email") || "shani@example.com";
    const storedAvatar = localStorage.getItem("user_avatar") || "";
    const regUserStr = localStorage.getItem("registeredUser");
    let regUser = {};
    try {
      if (regUserStr) regUser = JSON.parse(regUserStr);
    } catch (e) { }

    return {
      name: regUser.name || storedUser,
      email: regUser.email || storedEmail,
      avatar: regUser.image || storedAvatar || "",
    };
  });

  // Modal Form State
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    avatar: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Sync profile from LocalStorage & custom events
  const loadProfileFromStorage = () => {
    const storedUser = localStorage.getItem("user") || "Shani Suthar";
    const storedEmail = localStorage.getItem("user_email") || "shani@example.com";
    const storedAvatar = localStorage.getItem("user_avatar") || "";
    const regUserStr = localStorage.getItem("registeredUser");
    let regUser = {};
    try {
      if (regUserStr) regUser = JSON.parse(regUserStr);
    } catch (e) { }

    setUserProfile({
      name: regUser.name || storedUser,
      email: regUser.email || storedEmail,
      avatar: regUser.image || storedAvatar || "",
    });
  };

  useEffect(() => {
    loadProfileFromStorage();
    window.addEventListener("user_profile_updated", loadProfileFromStorage);
    window.addEventListener("storage", loadProfileFromStorage);

    return () => {
      window.removeEventListener("user_profile_updated", loadProfileFromStorage);
      window.removeEventListener("storage", loadProfileFromStorage);
    };
  }, []);

  // Close dropdown menu on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle escape key to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isModalOpen) {
        setIsModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen]);

  const handleOpenModal = () => {
    setIsDropdownOpen(false);
    setFormData({
      name: userProfile.name,
      email: userProfile.email,
      avatar: userProfile.avatar,
      newPassword: "",
      confirmPassword: "",
    });
    setError("");
    setSuccess("");
    setIsModalOpen(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    localStorage.removeItem("registeredUser");
    navigate("/login", { replace: true });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, avatar: reader.result }));
      setError("");
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
    setFormData((prev) => ({ ...prev, avatar: "" }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.name.trim()) {
      setError("Full Name is required.");
      return;
    }

    if (!formData.email.trim()) {
      setError("Email Address is required.");
      return;
    }

    if (formData.newPassword) {
      if (formData.newPassword.length < 6) {
        setError("New password must be at least 6 characters.");
        return;
      }
      if (formData.newPassword !== formData.confirmPassword) {
        setError("New passwords do not match.");
        return;
      }
    }

    setLoading(true);

    try {
      // Send API update if backend exists
      const token = localStorage.getItem("authToken");
      if (token) {
        try {
          await fetch(`${API_BASE_URL}/auth/profile`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              name: formData.name.trim(),
              email: formData.email.trim(),
              image: formData.avatar,
              password: formData.newPassword || undefined,
            }),
          });
        } catch (apiErr) {
          // Gracefully fallback to localStorage
        }
      }

      // Update LocalStorage
      localStorage.setItem("user", formData.name.trim());
      localStorage.setItem("user_email", formData.email.trim());
      localStorage.setItem("user_avatar", formData.avatar);

      const regUserStr = localStorage.getItem("registeredUser");
      let regUser = {};
      try {
        if (regUserStr) regUser = JSON.parse(regUserStr);
      } catch (err) { }

      const updatedRegUser = {
        ...regUser,
        name: formData.name.trim(),
        email: formData.email.trim(),
        image: formData.avatar,
      };
      if (formData.newPassword) {
        updatedRegUser.password = formData.newPassword;
      }
      localStorage.setItem("registeredUser", JSON.stringify(updatedRegUser));

      // Trigger event across application
      window.dispatchEvent(new Event("user_profile_updated"));

      setSuccess("Profile updated successfully!");
      setTimeout(() => {
        setIsModalOpen(false);
      }, 1000);
    } catch (err) {
      setError(err.message || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  const initials = getInitials(userProfile.name);

  return (
    <div className="relative inline-block" ref={menuRef}>
      {/* Avatar Button */}
      <button
        type="button"
        onClick={() => setIsDropdownOpen((prev) => !prev)}
        aria-label="User Profile"
        className="group flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white shadow-sm ring-2 ring-transparent transition-all hover:ring-indigo-500 hover:scale-105 active:scale-95 focus:outline-none sm:h-10 sm:w-10 sm:text-sm overflow-hidden"
      >
        {userProfile.avatar ? (
          <img
            src={userProfile.avatar}
            alt={userProfile.name}
            className="h-full w-full object-cover rounded-full"
          />
        ) : (
          <span>{initials}</span>
        )}
      </button>

      {/* Dropdown Menu */}
      {isDropdownOpen && (
        <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl ring-1 ring-black/5 z-50 animate-in fade-in zoom-in-95 duration-150">
          {/* User Info Header */}
          <div className="flex items-center gap-3 p-3 border-b border-slate-100 bg-slate-50/80 rounded-xl mb-1">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white shadow-sm overflow-hidden">
              {userProfile.avatar ? (
                <img
                  src={userProfile.avatar}
                  alt={userProfile.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{initials}</span>
              )}
            </div>
            <div className="overflow-hidden">
              <h4 className="truncate text-sm font-bold text-slate-900">
                {userProfile.name}
              </h4>
              <p className="truncate text-xs text-slate-500">{userProfile.email}</p>
            </div>
          </div>

          {/* Menu Items */}
          <button
            type="button"
            onClick={handleOpenModal}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-600"
          >
            <Pencil size={17} className="text-indigo-600" />
            Edit Profile
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      )}

      {/* Edit Profile Centered Modal via Portal */}
      {isModalOpen &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 p-4 sm:p-6 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
            {/* Modal Backdrop overlay click to close */}
            <div
              className="fixed inset-0"
              onClick={() => setIsModalOpen(false)}
            />

            {/* Modal Dialog Box centered */}
            <div className="relative z-10 my-auto w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl animate-in zoom-in-95 duration-200">
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-600/30">
                    <User size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900 leading-snug">
                      Edit Profile
                    </h3>
                    <p className="text-xs font-medium text-slate-500">
                      Update your account details and photo
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-200/60 hover:text-slate-700"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Modal Content / Form */}
              <form onSubmit={handleSaveProfile} className="p-6 space-y-4">
                {/* Feedback Alerts */}
                {error && (
                  <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-700">
                    <AlertCircle size={16} className="shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {success && (
                  <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 size={16} className="shrink-0" />
                    <span>{success}</span>
                  </div>
                )}

                {/* Avatar Upload */}
                <div className="flex items-center gap-4 py-2 border-b border-slate-100 pb-4">
                  <div className="relative group flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xl font-bold text-white shadow-md overflow-hidden border-2 border-slate-100">
                    {formData.avatar ? (
                      <img
                        src={formData.avatar}
                        alt="Avatar Preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span>{getInitials(formData.name)}</span>
                    )}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute inset-0 flex items-center justify-center bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity text-white cursor-pointer"
                      title="Change Photo"
                    >
                      <Camera size={22} />
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 cursor-pointer"
                    >
                      Upload Photo
                    </button>

                    {formData.avatar && (
                      <button
                        type="button"
                        onClick={handleRemoveAvatar}
                        className="ml-2 text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                    <p className="text-[11px] text-slate-400">JPG, PNG or GIF. Max 5MB.</p>
                  </div>
                </div>

                {/* Full Name */}
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Full Name
                  </label>
                  <div className="relative flex items-center">
                    <User size={18} className="absolute left-3.5 text-slate-400 pointer-events-none" />
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      placeholder="Enter full name"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 text-sm font-medium text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20"
                      required
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Email Address
                  </label>
                  <div className="relative flex items-center">
                    <Mail size={18} className="absolute left-3.5 text-slate-400 pointer-events-none" />
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      placeholder="Enter email address"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 text-sm font-medium text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20"
                      required
                    />
                  </div>
                </div>

                {/* Optional Password Section */}
                <div className="pt-2 border-t border-slate-100 space-y-3">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wider">
                    <ShieldCheck size={15} className="text-indigo-600" />
                    Change Password (Optional)
                  </span>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                        New Password
                      </label>
                      <div className="relative flex items-center">
                        <Lock size={16} className="absolute left-3 text-slate-400 pointer-events-none" />
                        <input
                          type={showPassword ? "text" : "password"}
                          value={formData.newPassword}
                          onChange={(e) =>
                            setFormData({ ...formData, newPassword: e.target.value })
                          }
                          placeholder="••••••••"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-8 text-xs font-medium text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-2.5 text-slate-400 hover:text-slate-600"
                        >
                          {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                        Confirm New Password
                      </label>
                      <div className="relative flex items-center">
                        <Lock size={16} className="absolute left-3 text-slate-400 pointer-events-none" />
                        <input
                          type={showPassword ? "text" : "password"}
                          value={formData.confirmPassword}
                          onChange={(e) =>
                            setFormData({ ...formData, confirmPassword: e.target.value })
                          }
                          placeholder="••••••••"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-4 text-xs font-medium text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-700 active:scale-95 disabled:opacity-70 cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save Changes"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

export default UserProfile;
