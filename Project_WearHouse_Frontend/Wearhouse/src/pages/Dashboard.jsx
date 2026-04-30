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
import { Bar, Line, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Filler,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Filler,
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
      color: "from-indigo-500 to-blue-600",
      icon: <Package size={24} />,
      trend: "+12.5%",
      trendColor: "text-emerald-500",
      bgLight: "bg-indigo-50",
    },
    {
      title: "Total Stock",
      value: dashboardData.quantity_stock_total,
      color: "from-fuchsia-500 to-purple-600",
      icon: <Archive size={24} />,
      trend: "+5.2%",
      trendColor: "text-emerald-500",
      bgLight: "bg-fuchsia-50",
    },
    {
      title: "Pending Orders",
      value: dashboardData.purchase_order_count,
      color: "from-orange-400 to-amber-600",
      icon: <ClipboardList size={24} />,
      trend: "-2.4%",
      trendColor: "text-rose-500",
      bgLight: "bg-orange-50",
    },
    {
      title: "Completed Sales",
      value: dashboardData.sales_bill_count,
      color: "from-emerald-400 to-teal-600",
      icon: <Receipt size={24} />,
      trend: "+18.7%",
      trendColor: "text-emerald-500",
      bgLight: "bg-emerald-50",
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
  const trendData = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [
      {
        label: "Sales",
        data: [120, 190, 300, 500, 220, 330],
        fill: true,
        borderColor: "rgba(99, 102, 241, 1)", // Indigo-500
        backgroundColor: "rgba(99, 102, 241, 0.1)",
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: "rgba(99, 102, 241, 1)",
      },
      {
        label: "Purchases",
        data: [80, 150, 250, 400, 180, 280],
        fill: true,
        borderColor: "rgba(16, 185, 129, 1)", // Emerald-500
        backgroundColor: "rgba(16, 185, 129, 0.1)",
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: "rgba(16, 185, 129, 1)",
      },
    ],
  };

  const distributionData = {
    labels: ["Purchase Orders", "Sales Bills"],
    datasets: [
      {
        data: [dashboardData.purchase_order_count || 12, dashboardData.sales_bill_count || 19],
        backgroundColor: [
          "rgba(245, 158, 11, 0.8)", // Amber-500
          "rgba(16, 185, 129, 0.8)", // Emerald-500
        ],
        borderColor: [
          "rgba(245, 158, 11, 1)",
          "rgba(16, 185, 129, 1)",
        ],
        borderWidth: 2,
        hoverOffset: 10,
      },
    ],
  };

  const trendOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          usePointStyle: true,
          font: { family: "'Inter', sans-serif", size: 12 }
        }
      },
      tooltip: {
        backgroundColor: "rgba(17, 24, 39, 0.9)",
        padding: 12,
        titleFont: { size: 14, weight: 'bold' },
        bodyFont: { size: 13 },
        cornerRadius: 8,
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: "rgba(229, 231, 235, 0.5)", drawBorder: false },
        ticks: { font: { family: "'Inter', sans-serif" } }
      },
      x: {
        grid: { display: false },
        ticks: { font: { family: "'Inter', sans-serif" } }
      },
    },
  };

  const distributionOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          padding: 20,
          usePointStyle: true,
          font: { family: "'Inter', sans-serif", size: 12 }
        }
      },
      tooltip: {
        backgroundColor: "rgba(17, 24, 39, 0.9)",
        padding: 12,
        cornerRadius: 8,
      }
    },
    cutout: "70%",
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
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {cards.map((card, index) => (
          <motion.div
            key={index}
            className="group relative bg-white rounded-3xl p-6 shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-500 h-full"
            variants={itemVariants}
            whileHover={{ y: -8 }}
          >
            {/* Background Decorative Element */}
            <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full opacity-[0.03] transition-transform duration-700 group-hover:scale-150 bg-current`} style={{ color: card.color.split(' ')[0].replace('from-', '') }}></div>
            
            <div className="relative flex flex-col h-full justify-between">
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-2xl bg-gradient-to-br ${card.color} text-white shadow-lg shadow-indigo-200/20`}>
                  {card.icon}
                </div>
                <div className={`px-2.5 py-1 rounded-lg text-xs font-bold ${card.trendColor} bg-opacity-10 bg-current flex items-center`}>
                  {card.trend}
                  <TrendingUp size={12} className="ml-1" />
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">{card.title}</h3>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black text-gray-900 leading-none">
                    {card.value?.toLocaleString()}
                  </span>
                  <span className="text-xs font-medium text-gray-400">units</span>
                </div>
              </div>

              {/* Progress Bar (Decorative) */}
              <div className="mt-6 h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                <motion.div 
                  className={`h-full bg-gradient-to-r ${card.color}`}
                  initial={{ width: 0 }}
                  animate={{ width: "70%" }}
                  transition={{ duration: 1, delay: 0.5 + (index * 0.1) }}
                />
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Sales & Purchases Trend */}
        <motion.div
          className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900 flex items-center">
              <TrendingUp className="mr-2 text-indigo-500" size={24} /> 
              Performance Trends
            </h3>
            <div className="flex gap-2">
              <span className="flex items-center text-xs font-semibold text-gray-500">
                <span className="w-3 h-3 bg-indigo-500 rounded-full mr-1"></span> Sales
              </span>
              <span className="flex items-center text-xs font-semibold text-gray-500">
                <span className="w-3 h-3 bg-emerald-500 rounded-full mr-1"></span> Purchases
              </span>
            </div>
          </div>
          <div className="h-[380px] w-full">
            <Line data={trendData} options={trendOptions} />
          </div>
        </motion.div>

        {/* Order Distribution */}
        <motion.div
          className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <Sparkles className="mr-2 text-amber-500" size={24} />
            Order Balance
          </h3>
          <div className="h-[380px] flex items-center justify-center relative">
            <Doughnut data={distributionData} options={distributionOptions} />
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-4xl font-black text-gray-900 leading-none">
                {dashboardData.purchase_order_count + dashboardData.sales_bill_count}
              </span>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mt-1">Total Orders</span>
            </div>
          </div>
        </motion.div>
      </div>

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