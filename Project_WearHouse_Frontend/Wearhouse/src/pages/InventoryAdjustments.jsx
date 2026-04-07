import React, { useEffect, useState } from "react";
import { companyAPI } from "../config/axiosCompany";
import { useNotification } from "../context/NotificationContext";

const InventoryAdjustments = () => {
  const [expiringItems, setExpiringItems] = useState([]);
  const { incrementNotification } = useNotification()

  useEffect(() => {
    const fetchExpiringItems = async () => {
      try {
        const token = localStorage.getItem("access");
        const response = await companyAPI.get("expiry_date", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setExpiringItems(response.data.data);
        if (response.data.data.length > 0) {
          incrementNotification(
            `${response.data.data.length} items expiring within a month`
          );
        }
      } catch (error) {
        console.error("Error fetching expiring items:", error);
      }
    };

    fetchExpiringItems();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">
        📦 Inventory Adjustments
      </h1>
      <p className="text-gray-600 mb-4">
        Items expiring within <span className="font-semibold">1 month</span>:
      </p>

      {expiringItems.length === 0 ? (
        <p className="text-gray-500 mt-4 text-lg">No items expiring soon 🎉</p>
      ) : (
        <div className="overflow-x-auto shadow-lg rounded-lg">
          <table className="min-w-full bg-white border border-gray-200 rounded-lg">
            <thead className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
              <tr>
                <th className="py-3 px-6 text-left">Item Name</th>
                <th className="py-3 px-6 text-left">Expiry Date</th>
                <th className="py-3 px-6 text-left">Quantity in Stock</th>
                <th className="py-3 px-6 text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {expiringItems.map((item, index) => (
                <tr
                  key={item.id}
                  className={`border-b hover:bg-gray-50 ${index % 2 === 0 ? "bg-gray-100" : "bg-white"
                    }`}
                >
                  <td className="py-3 px-6 font-medium text-gray-800">
                    {item.name}
                  </td>
                  <td className="py-3 px-6 text-red-600 font-semibold">
                    {item.expiry_date}
                  </td>
                  <td className="py-3 px-6 text-blue-600 font-semibold">
                    {item.quantity_in_stock}
                  </td>
                  <td className="py-3 px-6 text-center">
                    <span className="bg-yellow-200 text-yellow-800 px-3 py-1 rounded-full text-sm font-semibold shadow-sm">
                      Expiring Soon
                    </span>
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

export default InventoryAdjustments;
