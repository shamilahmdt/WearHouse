import React, { useEffect, useState } from "react";
import { companyAPI } from "../config/axiosCompany";
import toast from "react-hot-toast";
import { useNotification } from "../context/NotificationContext";

const PurchaseOrders = () => {
  const [lowStock, setLowStock] = useState([]);
  const { incrementNotification } = useNotification()

  /* 🔹 Fetch Low Stock Items */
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

  /* 🔹 Download as CSV */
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
    <div className="p-6">
      {/* 🔹 Header with Download Button */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-red-600">⚠ Low Stock Items</h2>
        {lowStock.length > 0 && (
          <button
            onClick={downloadCSV}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 shadow"
          >
            ⬇ Download All
          </button>
        )}
      </div>

      {/* 🔹 Table */}
      {lowStock.length === 0 ? (
        <p className="text-gray-500">✅ All items are sufficiently stocked.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border rounded-lg overflow-hidden shadow">
            <thead className="bg-red-100">
              <tr>
                <th className="border p-2">Item</th>
                <th className="border p-2">Stock</th>
                <th className="border p-2">Category</th>
                <th className="border p-2">Warehouse</th>
              </tr>
            </thead>
            <tbody>
              {lowStock.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="border p-2 text-center">{item.name}</td>
                  <td className="border p-2 text-center text-red-600 font-bold">
                    {item.quantity_in_stock}
                  </td>
                  <td className="border p-2 text-center">
                    {item.category_name}
                  </td>
                  <td className="border p-2 text-center">
                    {item.warehouse_name}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PurchaseOrders;
