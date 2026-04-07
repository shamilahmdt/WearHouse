import React, { useEffect, useState } from "react";
import { companyAPI } from "../config/axiosCompany";
import toast from "react-hot-toast";
import { useForm } from "react-hook-form";
import { X, Plus, Warehouse as WarehouseIcon, MapPin, Layers, Pencil, Trash2 } from "lucide-react";

const Warehouses = () => {
  const [warehouses, setWarehouses] = useState([]);
  const [addEditWarehouse, setAddEditWarehouse] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [isEdit, setIsEdit] = useState(false);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm({
    defaultValues: {
      name: "",
      location: "",
      num_units: 1,
    }
  });

  const numUnits = watch("num_units");

  // Helper: compute ordinal
  const getOrdinal = (n) => {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };

  // Generate preview unit names
  const previewUnits = Array.from({ length: Number(numUnits) || 0 }, (_, i) => `${getOrdinal(i + 1)} unit`);

  // Fetch all warehouses
  const getWarehouses = async () => {
    try {
      const token = localStorage.getItem("access");
      const response = await companyAPI.get("warehouse/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setWarehouses(response.data.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch warehouses");
    }
  };

  useEffect(() => {
    getWarehouses();
  }, []);

  // Open modal for add or edit
  const openAddEditModal = (warehouse = null) => {
    if (warehouse) {
      setIsEdit(true);
      setSelectedWarehouse(warehouse);
      setValue("name", warehouse.name);
      setValue("location", warehouse.location);
      setValue("num_units", warehouse.num_units || 1);
    } else {
      setIsEdit(false);
      setSelectedWarehouse(null);
      reset();
    }
    setAddEditWarehouse(true);
  };

  // Add or edit warehouse
  const onSubmit = async (data) => {
    const token = localStorage.getItem("access");
    const payload = {
      name: data.name,
      location: data.location,
      num_units: Number(data.num_units) || 1,
    };
    try {
      if (isEdit && selectedWarehouse) {
        await companyAPI.put(`warehouse/${selectedWarehouse.id}/update/`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Warehouse updated successfully");
      } else {
        await companyAPI.post("warehouse/add/", payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Warehouse added successfully");
      }
      reset();
      setAddEditWarehouse(false);
      getWarehouses();
    } catch (error) {
      toast.error("Failed to save warehouse");
    }
  };

  // Delete warehouse
  const deleteWarehouse = async (id) => {
    if (!window.confirm("Are you sure you want to delete this warehouse?")) return;
    try {
      const token = localStorage.getItem("access");
      await companyAPI.delete(`warehouse/${id}/delete/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Warehouse deleted successfully");
      getWarehouses();
    } catch (error) {
      toast.error("Failed to delete warehouse");
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <WarehouseIcon size={24} /> WAREHOUSES
        </h1>
        <button
          onClick={() => openAddEditModal()}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition text-sm shadow-sm"
        >
          <Plus size={16} /> Add Warehouse
        </button>
      </div>

      {/* Add/Edit Modal */}
      {addEditWarehouse && (
        <div className="fixed inset-0 flex justify-center items-center z-40 bg-black bg-opacity-50">
          <div className="p-6 bg-white rounded-xl shadow-2xl w-[70%] relative">
            <button
              onClick={() => setAddEditWarehouse(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-red-500 transition"
            >
              <X />
            </button>

            <h2 className="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">
              {isEdit ? "Edit Warehouse" : "Add Warehouse"}
            </h2>

            <form className="grid grid-cols-2 gap-6 mt-4" onSubmit={handleSubmit(onSubmit)}>
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700">
                  Warehouse Name
                </label>
                <input
                  type="text"
                  {...register("name", { required: "Warehouse name is required" })}
                  className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                />
                {errors.name && (
                  <p className="text-sm text-red-500 mt-1">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700">Location</label>
                <input
                  type="text"
                  {...register("location")}
                  className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700">Number of Units</label>
                <input
                  type="number"
                  min="1"
                  {...register("num_units", { required: "Number of units is required", min: { value: 1, message: "At least 1 unit" } })}
                  className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                />
                {errors.num_units && (
                  <p className="text-sm text-red-500 mt-1">{errors.num_units.message}</p>
                )}
              </div>

              {/* Generated Unit Names Preview */}
              {Number(numUnits) > 0 && (
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-700">Unit Names (auto-generated)</label>
                  <div className="border border-gray-200 rounded-md p-3 bg-gray-50 max-h-40 overflow-y-auto space-y-1">
                    {previewUnits.map((unitName, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                        <Layers size={14} className="text-blue-500" />
                        <span>{unitName}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Buttons */}
              <div className="col-span-2 flex justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setAddEditWarehouse(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition text-sm font-medium"
                >
                  {isEdit ? "Update" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Warehouses Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {warehouses.map((wh) => {
          // Use actual units from the API (DB records)
          const dbUnits = wh.units || [];
          return (
            <div
              key={wh.id}
              className="bg-white p-5 rounded-xl shadow-md hover:shadow-xl border border-gray-100 transition flex flex-col justify-between"
            >
              <div>
                <h4 className="font-semibold text-gray-800 text-lg mb-2 flex items-center gap-2">
                  <WarehouseIcon size={18} className="text-blue-600" /> {wh.name}
                </h4>
                <p className="text-sm text-gray-600 flex items-center gap-1">
                  <MapPin size={14} /> Location: {wh.location || "N/A"}
                </p>
                <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                  <Layers size={14} /> Units: {wh.num_units || 0}
                </p>

                {/* Show actual DB unit names */}
                {dbUnits.length > 0 && (
                  <div className="mt-3 border-t pt-2">
                    <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Unit Names:</p>
                    <div className="flex flex-wrap gap-1">
                      {dbUnits.map((unit) => (
                        <span key={unit.id} className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full border border-blue-200">
                          {unit.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-between gap-2 mt-5">
                <button
                  onClick={() => openAddEditModal(wh)}
                  className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition text-sm font-medium"
                >
                  <Pencil size={14} /> Edit
                </button>
                <button
                  onClick={() => deleteWarehouse(wh.id)}
                  className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition text-sm font-medium"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Warehouses;
