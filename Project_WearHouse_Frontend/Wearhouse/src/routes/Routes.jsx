import { createBrowserRouter } from "react-router-dom";
import Dashboard from "../pages/Dashboard";
import Items from "../pages/Items";
import Categories from "../pages/Categories";
import Warehouses from "../pages/Warehouses";
import Suppliers from "../pages/Suppliers";
import StockManagement from "../pages/StockManagement";
import SalesOrders from "../pages/SalesOrders";
import InventoryAdjustments from "../pages/InventoryAdjustments";
import Customers from "../pages/Customers";
import UserLayout from "../layout/UserLayout";
import Login from "../pages/Login";
import AuthUser from "./protected_rout/AuthUser";
import SignUp from "../pages/SignUp";
import PurchaseBills from "../pages/PurchaseBills";
import Profile from "../pages/Profile";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <UserLayout />,
    children: [
      {
        element: <AuthUser />,   // 🔒 Protect everything inside
        children: [
          {
            path: "/",
            element: <Dashboard />,
          },
          {
            path: "items",
            element: <Items />,
          },
          {
            path: "categories",
            element: <Categories />,
          },
          {
            path: "warehouses",
            element: <Warehouses />,
          },
          {
            path: "suppliers",
            element: <Suppliers />,
          },
          {
            path: "stock-management",
            element: <StockManagement />,
          },{
            path: "purchase-bills",
            element: <PurchaseBills />,
          },
          {
            path: "sales-orders",
            element: <SalesOrders />,
          },
          {
            path: "inventory-adjustments",
            element: <InventoryAdjustments />,
          },
          {
            path: "customers",
            element: <Customers />,
          },
          {
            path: "profile",
            element: <Profile />,
          },
        ],
      },
    ],
  },
  {
    path: "login",
    element: <Login />,
  },
  {
    path: "register",
    element: <SignUp />,
  },
]);
