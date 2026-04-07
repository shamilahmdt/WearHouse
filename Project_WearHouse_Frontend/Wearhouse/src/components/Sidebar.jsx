import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Tags,
  Warehouse,
  Handshake,
  PackageCheck,
  Receipt,
  TrendingUp,
  ShoppingCart,
  SlidersHorizontal,
  MapPin,
  LogOut,
} from "lucide-react";
import { useSign } from "../context/AuthContext";
import toast from "react-hot-toast";

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useSign();

  const menuItems = [
    { label: "Dashboard", icon: <LayoutDashboard size={18} />, path: "/" },
    { label: "Items", icon: <Package size={18} />, path: "/items" },
    { label: "Categories", icon: <Tags size={18} />, path: "/categories" },
    { label: "Warehouses", icon: <Warehouse size={18} />, path: "/warehouses" },
    { label: "Suppliers", icon: <Handshake size={18} />, path: "/suppliers" },
    { label: "Stock Management", icon: <PackageCheck size={18} />, path: "/stock-management" },
    { label: "Purchase Bills", icon: <Receipt size={18} />, path: "/purchase-bills" },
    { label: "Sales Orders", icon: <ShoppingCart size={18} />, path: "/sales-orders" },
    { label: "Adjustments", icon: <SlidersHorizontal size={18} />, path: "/inventory-adjustments" },
    { label: "Customer Addresses", icon: <MapPin size={18} />, path: "/customers" },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
    toast.success("Logged out successfully");
  };

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-gray-800 text-white shadow-lg z-40 flex flex-col">
      {/* Sidebar Header */}
      <div className="p-6 border-b border-gray-700">
        <h1 className="text-2xl font-bold">Inventory Pro</h1>
        <p className="text-sm text-gray-400">Warehouse Management</p>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive =
            location.pathname === item.path ||
            (item.path !== "/" && location.pathname.startsWith(item.path));

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center py-2 px-4 rounded-md transition-all cursor-pointer
                ${isActive ? "bg-gray-700 font-semibold" : "hover:bg-gray-700"}`}
            >
              <span className={`mr-3 ${isActive ? "text-white" : "text-gray-400"}`}>{item.icon}</span>
              <span className={`text-sm ${isActive ? "text-white" : "text-gray-400"}`}>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Logout Button */}
      <div className="p-4 border-t border-gray-700">
        <button
          onClick={handleLogout}
          className="flex items-center w-full py-2.5 px-4 rounded-md text-gray-400 hover:bg-red-600/20 hover:text-red-400 transition-all group"
        >
          <LogOut size={18} className="mr-3 group-hover:text-red-400 transition-colors" />
          <span className="text-sm font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;