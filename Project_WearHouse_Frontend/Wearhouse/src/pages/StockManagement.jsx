import React, { useEffect, useState } from "react";
import { companyAPI } from "../config/axiosCompany";
import toast from "react-hot-toast";
import { useNotification } from "../context/NotificationContext";
import { AlertTriangle, Download, Package, Layers, Warehouse } from "lucide-react";

const StockManagement = () => {
  const [lowStock, setLowStock] = useState([]);
  const { incrementNotification } = useNotification()

  /* Fetch Low Stock Items */
  const getLowStock = async () => {
    try {
      const token = localStorage.getItem("access");
      const response = await companyAPI.get("item/low_stock/?threshold=3", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setLowStock(response.data.data);
      toast.success(response.data.message || "Low stock items loaded");

      if (response.data.data.length > 0) {
        incrementNotification(
          `${response.data.data.length} items low in stock`
        );
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to fetch low stock items"
      );
    }
  };

  useEffect(() => {
    getLowStock();
  }, []);

  /* Download as CSV */
  const downloadCSV = () => {
    if (lowStock.length === 0) {
      toast.error("No low stock items to download");
      return;
    }

    const headers = ["Item", "Stock", "Category", "Warehouse"];
    const rows = lowStock.map((item) => [
      item.name,
      item.quantity_in_stock,
      item.category_name,
      item.warehouse_name,
    ]);

    const csvContent =
      [headers, ...rows].map((row) => row.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "low_stock_items.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header with Download Button */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <AlertTriangle className="text-red-500" size={28} /> 
          STOCK MANAGEMENT <span className="text-lg text-gray-500 font-medium ml-2">(Low Stock Items)</span>
        </h2>
        {lowStock.length > 0 && (
          <button
            onClick={downloadCSV}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 shadow-sm transition text-sm font-medium"
          >
            <Download size={16} /> Download CSV
          </button>
        )}
      </div>

      {/* Table */}
      {lowStock.length === 0 ? (
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 text-center">
          <Package className="mx-auto text-green-500 mb-3" size={48} />
          <p className="text-gray-600 font-medium text-lg">All items are sufficiently stocked.</p>
          <p className="text-sm text-gray-400 mt-1">No low stock alerts at the moment.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead className="bg-red-50 text-red-700 border-b border-red-100">
                <tr>
                  <th className="p-4 text-left font-semibold">
                    <div className="flex items-center gap-2"><Package size={16} /> Item Name</div>
                  </th>
                  <th className="p-4 text-center font-semibold text-red-600">
                    Stock Level
                  </th>
                  <th className="p-4 text-left font-semibold">
                    <div className="flex items-center gap-2"><Layers size={16} /> Category</div>
                  </th>
                  <th className="p-4 text-left font-semibold">
                    <div className="flex items-center gap-2"><Warehouse size={16} /> Warehouse</div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {lowStock.map((item) => (
                  <tr key={item.id} className="hover:bg-red-50/30 transition-colors">
                    <td className="p-4 text-gray-800 font-medium">{item.name}</td>
                    <td className="p-4 text-center">
                      <span className="inline-block px-3 py-1 bg-red-100 text-red-700 font-bold rounded-full text-sm border border-red-200 shadow-sm">
                        {item.quantity_in_stock}
                      </span>
                    </td>
                    <td className="p-4 text-gray-600">{item.category_name}</td>
                    <td className="p-4 text-gray-600">{item.warehouse_name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default StockManagement;
