import React, { useState, useEffect, useRef } from "react";
import { customerAPI } from "../config/axiosCustomer";
import { companyAPI } from "../config/axiosCompany";
import toast from "react-hot-toast";
import { useNotification } from "../context/NotificationContext";
import { useNavigate } from "react-router-dom";
import { User, Mail, ChevronDown } from "lucide-react";
import { useSign } from "../context/AuthContext";

const Topbar = ({ pageTitle = "Inventory Management" }) => {
  const [user, setUser] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const navigate = useNavigate();
  const { logout } = useSign();

  const { notifications, notificationCount, resetNotification, incrementNotification } =
    useNotification();

  // ✅ Fetch user profile
  const fetchUser = async () => {
    try {
      const token = localStorage.getItem("access");
      const res = await customerAPI.get("profile/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(res.data.data);
      setPreviewImage(res.data.data.profile_image);
    } catch {
      toast.error("Failed to load profile");
    }
  };

  // ✅ Fetch notifications on page load
  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem("access");

      // Fetch low stock
      const lowRes = await companyAPI.get("item/low_stock/?threshold=3", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (lowRes.data.data.length > 0) {
        incrementNotification(`${lowRes.data.data.length} items are low in stock`);
      }

      // Fetch expiring items
      const expRes = await companyAPI.get("expiry_date", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (expRes.data.data.length > 0) {
        incrementNotification(`${expRes.data.data.length} items are expiring soon`);
      }
    } catch (error) {
      console.error("Notification fetch failed:", error);
    }
  };

  useEffect(() => {
    fetchUser();
    fetchNotifications();
  }, []);

  // ✅ Close dropdowns when clicking outside
  useEffect(() => {
    const handleClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // ✅ Navigate when clicking notification
  const handleNotificationClick = (msg) => {
    if (msg.includes("expiring")) navigate("/inventory-adjustments");
    else if (msg.includes("low")) navigate("/stock-management");
    resetNotification();
    setNotifOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
    toast.success("Logged out successfully");
  };

  return (
    <header className="h-16 bg-white shadow flex items-center justify-between px-6 border-b relative">
      <h1 className="text-2xl font-bold text-gray-800">{pageTitle}</h1>

      {user && (
        <div className="flex items-center space-x-4">
          {/* 🔔 Notification Bell */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              className="p-3 bg-gray-100 hover:bg-gray-200 rounded-full relative transition"
            >
              🔔
              {notificationCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                  {notificationCount}
                </span>
              )}
            </button>

            {/* 🔽 Notification Dropdown */}
            {notifOpen && (
              <div className="absolute right-0 mt-3 w-64 bg-white rounded-xl shadow-lg border border-gray-200 z-50">
                <div className="p-3 border-b font-semibold text-gray-700">
                  Notifications
                </div>

                <div className="max-h-48 overflow-y-auto">
                  {notificationCount === 0 ? (
                    <p className="text-gray-500 text-sm p-3 text-center">
                      No new notifications 🎉
                    </p>
                  ) : (
                    notifications.map((msg, i) => (
                      <button
                        key={i}
                        onClick={() => handleNotificationClick(msg)}
                        className="w-full text-left text-sm text-gray-700 px-3 py-2 hover:bg-gray-100 transition"
                      >
                        {msg}
                      </button>
                    ))
                  )}
                </div>

                {notificationCount > 0 && (
                  <button
                    onClick={resetNotification}
                    className="w-full text-blue-600 py-2 hover:bg-blue-50 border-t rounded-b-xl font-medium"
                  >
                    Clear All
                  </button>
                )}
              </div>
            )}
          </div>

          {/* 👤 Profile Section */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => navigate('/profile')}
              className="flex items-center gap-2 hover:bg-gray-100 rounded-lg px-2 py-1.5 transition"
            >
              <div className="w-9 h-9 rounded-full overflow-hidden bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                {previewImage ? (
                  <img
                    src={previewImage}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User size={18} className="text-white" />
                )}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-semibold text-gray-800 leading-tight">
                  {user.first_name || "User"}
                </p>
                <p className="text-xs text-gray-400 leading-tight">
                  {String(user.is_superuser) === 'true' || user.is_superuser === true ? "Admin" : "Staff"}
                </p>
              </div>
              <ChevronDown 
                size={14} 
                className={`text-gray-400 transition-transform ${profileOpen ? "rotate-180" : ""}`} 
                onClick={(e) => {
                  e.stopPropagation();
                  setProfileOpen(!profileOpen);
                }}
              />
            </button>

            {/* Profile Dropdown */}
            {profileOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-gray-200 z-50 overflow-hidden">
                {/* Profile Header */}
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-white/20 flex items-center justify-center border-2 border-white/40">
                      {previewImage ? (
                        <img src={previewImage} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <User size={22} className="text-white" />
                      )}
                    </div>
                    <div>
                      <p className="text-white font-semibold text-sm">
                        {user.first_name && user.last_name
                          ? `${user.first_name} ${user.last_name}`
                          : user.username || "User"}
                      </p>
                      <p className="text-blue-100 text-xs">
                        {user.is_superuser ? "Administrator" : "Staff Member"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Profile Details */}
                <div className="p-3 space-y-1">
                  {user.email && (
                    <div className="flex items-center gap-2 text-sm text-gray-600 px-2 py-1.5">
                      <Mail size={14} className="text-gray-400" />
                      <span className="truncate">{user.email}</span>
                    </div>
                  )}
                  {user.phone_number && (
                    <div className="flex items-center gap-2 text-sm text-gray-600 px-2 py-1.5">
                      <span className="text-gray-400 text-xs">📞</span>
                      <span>{user.phone_number}</span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="border-t p-1">
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      navigate("/profile");
                    }}
                    className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition font-medium flex items-center gap-2"
                  >
                    <User size={16} className="text-gray-400" /> My Profile
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition font-medium flex items-center gap-2 mt-1"
                  >
                    <span className="text-red-400">🚪</span> Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Topbar;
