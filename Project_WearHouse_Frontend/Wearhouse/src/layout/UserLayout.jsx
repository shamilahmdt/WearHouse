import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

const UserLayout = () => {
  return (
    <div className="flex">
      {/* Sidebar on the left */}
      <Sidebar />

      {/* Main content area */}
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        {/* Topbar */}
        <Topbar />

        {/* Routed content */}
        <main className="flex-1 p-6 bg-gray-50">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="bg-gray-200 p-4 text-center">
          © {new Date().getFullYear()} Dashboard. All rights reserved.
        </footer>
      </div>
    </div>
  );
};

export default UserLayout;
