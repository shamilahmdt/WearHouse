import React, { useState, useEffect } from "react";
import { companyAPI } from "../config/axiosCompany";
import { motion } from "framer-motion";
import clsx from "clsx";
import {
  Package,
  Archive,
  ClipboardList,
  Receipt,
  TriangleAlert,
  TrendingUp,
  Sparkles,
} from "lucide-react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState({
    item_count: 0,
    quantity_stock_total: 0,
    purchase_order_count: 0,
    sales_bill_count: 0,
  });

  const [lowStock, setLowStock] = useState([]);
  const [recentItems, setRecentItems] = useState([]);

  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem("access");
      const response = await companyAPI.get("dashbord/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDashboardData(response.data.data);
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    }
  };

  const fetchLowStock = async () => {
    try {
      const token = localStorage.getItem("access");
      const response = await companyAPI.get(
        "item/low_stock/?threshold=3", // Increased threshold for demo
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setLowStock(response.data.data);
    } catch (error) {
      console.error("Failed to fetch low stock items:", error);
    }
  };

  const fetchRecentItems = async () => {
    try {
      const token = localStorage.getItem("access");
      const response = await companyAPI.get("item/?ordering=-created_at&limit=5", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRecentItems(response.data.data);
    } catch (error) {
      console.error("Failed to fetch recent items:", error);
    }
  };

  useEffect(() => {
    fetchDashboard();
    fetchLowStock();
    fetchRecentItems();
  }, []);

  const cards = [
    {
      title: "Total Items",
      value: dashboardData.item_count,
      color: "blue",
      icon: <Package size={28} />,
    },
    {
      title: "Total Stock",
      value: dashboardData.quantity_stock_total,
      color: "purple",
      icon: <Archive size={28} />,
    },
    {
      title: "Pending Purchase Orders",
      value: dashboardData.purchase_order_count,
      color: "yellow",
      icon: <ClipboardList size={28} />,
    },
    {
      title: "Completed Sales Bills",
      value: dashboardData.sales_bill_count,
      color: "green",
      icon: <Receipt size={28} />,
    },
  ];

  const recentMovements = [
    {
      item: "Laptop Dell XPS 13",
      location: "Warehouse A → Warehouse B",
      quantity: "+25",
      color: "green",
    },
    {
      item: "Office Chair Pro",
      location: "Sale Order #SO-2024-001",
      quantity: "-5",
      color: "red",
    },
    {
      item: "Wireless Mouse",
      location: "Purchase Order #PO-2024-045",
      quantity: "+100",
      color: "green",
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 },
  };

  // Chart Data and Options
  const chartData = {
    labels: ["January", "February", "March", "April", "May", "June"],
    datasets: [
      {
        label: "Sales",
        data: [120, 190, 300, 500, 220, 330],
        backgroundColor: "rgba(59, 130, 246, 0.6)", 
        borderColor: "rgba(59, 130, 246, 1)",
        borderWidth: 1,
        borderRadius: 5,
      },
      {
        label: "Purchases",
        data: [80, 150, 250, 400, 180, 280],
        backgroundColor: "rgba(16, 185, 129, 0.6)", 
        borderColor: "rgba(16, 185, 129, 1)",
        borderWidth: 1,
        borderRadius: 5,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: "rgba(209, 213, 219, 0.5)",
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Page Heading */}
      <motion.h1
        className="text-3xl font-bold mb-8 text-gray-800"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        Dashboard Overview
      </motion.h1>

      {/* Summary Cards */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {cards.map((card, index) => (
          <motion.div
            key={index}
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-lg transition-shadow duration-300"
            variants={itemVariants}
            whileHover={{ scale: 1.05, y: -5 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">{card.title}</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">
                  {card.value}
                </p>
              </div>
              <div
                className={`p-4 rounded-full bg-${card.color}-100 text-${card.color}-600`}
              >
                {card.icon}
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Chart Section */}
      <motion.div
        className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center">
            <TrendingUp className="mr-2 text-blue-500" size={22} /> Sales & Purchases
          </h3>
        </div>
        <div className="h-80">
          <Bar data={chartData} options={chartOptions} />
        </div>
      </motion.div>

      {/* Recent Activity + Low Stock + Recent Items */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Stock Movements */}
        <motion.div
          className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Recent Stock Movements
          </h3>
          <div className="space-y-3">
            {recentMovements.map((movement, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="font-medium text-gray-800">{movement.item}</p>
                  <p className="text-sm text-gray-500">{movement.location}</p>
                </div>
                <span
                  className={`font-semibold ${movement.color === "green"
                      ? "text-green-600"
                      : "text-red-600"
                    }`}
                >
                  {movement.quantity}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Low Stock Items */}
        <motion.div
          className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <TriangleAlert className="mr-2 text-yellow-500" size={22} /> Low Stock Items
          </h3>

          {lowStock.length > 0 ? (
            <div className="space-y-4">
              {lowStock.map((item, index) => (
                <div
                  key={index}
                  className="p-4 rounded-lg border border-gray-100 shadow-sm hover:shadow-md transition bg-gray-50"
                >
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {/* Item Name */}
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-semibold">
                        Item Name
                      </p>
                      <p className="font-medium text-gray-800">{item.name}</p>
                    </div>

                    {/* Category */}
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-semibold">
                        Category
                      </p>
                      <p className="font-medium text-gray-800">{item.category_name}</p>
                    </div>

                    {/* Warehouse */}
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-semibold">
                        Warehouse
                      </p>
                      <p className="font-medium text-gray-800">{item.warehouse_name}</p>
                    </div>

                    {/* Stock Status */}
                    <div className="col-span-2 md:col-span-3">
                      <p className="text-xs text-gray-500 uppercase font-semibold">
                        Stock Status
                      </p>
                      <span
                        className={clsx(
                          "px-3 py-1 inline-block text-sm font-semibold rounded-full",
                          item.quantity_in_stock < 3
                            ? "bg-red-100 text-red-700"
                            : "bg-yellow-100 text-yellow-700"
                        )}
                      >
                        Current: {item.quantity_in_stock} | Minimum Required: 5
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm mt-4">
              ✅ All items are sufficiently stocked.
            </p>
          )}
        </motion.div>

        {/* Recently Added Items */}
        <motion.div
          className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 lg:col-span-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <Sparkles className="mr-2 text-purple-500" size={22} /> Recently Added Items
          </h3>
          {recentItems.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              {recentItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-lg border bg-gray-50 flex flex-col justify-between"
                >
                  <div>
                    <p className="font-medium text-gray-800 truncate">{item.name}</p>
                    <p className="text-xs text-gray-500">{item.category_name}</p>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-sm font-bold text-blue-600">
                      ₹{item.price}
                    </span>
                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-700">
                      Stock: {item.quantity_in_stock}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm mt-4">
              No recent items found.
            </p>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;