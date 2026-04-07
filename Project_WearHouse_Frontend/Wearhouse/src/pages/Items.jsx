import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { companyAPI } from "../config/axiosCompany";
import { Plus, Search, Edit2, Trash2, X } from "lucide-react";

const Items = () => {
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [addEditModal, setAddEditModal] = useState(false);
  const [allView, setAllView] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [category, setCategory] = useState([]);
  const [unit, setUnit] = useState([]);
  const [warehouse, setWarehouse] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isEdit, setIsEdit] = useState(false);
  const [selectedUnits, setSelectedUnits] = useState([]);
  const [noExpiry, setNoExpiry] = useState(false);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  // Fetch all items
  const getItems = async () => {
    try {
      const token = localStorage.getItem("access");
      const response = await companyAPI.get("item/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setItems(response.data.data);
      setFilteredItems(response.data.data);
    } catch (error) {
      toast.error("Failed to fetch items");
    }
  };

  // Fetch dropdowns
  const getDropDowns = async () => {
    try {
      const token = localStorage.getItem("access");
      const [catRes, unitRes, warehouseRes] = await Promise.all([
        companyAPI.get("category/", { headers: { Authorization: `Bearer ${token}` } }),
        companyAPI.get("unit/", { headers: { Authorization: `Bearer ${token}` } }),
        companyAPI.get("warehouse/", { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      setCategory(catRes.data.data);
      setUnit(unitRes.data.data);
      setWarehouse(warehouseRes.data.data);
    } catch (error) {
      toast.error("Failed to fetch dropdown data");
    }
  };

  // Open Add/Edit Modal
  const openAddEditModal = (item = null) => {
    getDropDowns();
    setAddEditModal(true);
    if (item) {
      setIsEdit(true);
      setSelectedItem(item);
      setValue("name", item.name);
      setValue("description", item.description);
      setValue("category", item.category || "");
      setValue("warehouse", item.warehouse || "");
      setSelectedUnits(item.units ? item.units.map(Number) : []);
      setValue("price", item.price);
      setValue("quantity_in_stock", item.quantity_in_stock);
      setValue("manufacture_date", item.manufacture_date ? item.manufacture_date.split('T')[0] : "");
      if (item.expiry_date) {
        setNoExpiry(false);
        setValue("expiry_date", item.expiry_date.split('T')[0]);
      } else {
        setNoExpiry(true);
        setValue("expiry_date", "");
      }
    } else {
      setIsEdit(false);
      setSelectedItem(null);
      setSelectedUnits([]);
      setNoExpiry(false);
      reset();
    }
  };

  const openViewModal = (item) => {
    setSelectedItem(item);
    setAllView(true);
  };

  const closeViewModal = () => {
    setSelectedItem(null);
    setAllView(false);
  };

  // Toggle unit selection
  const toggleUnit = (unitId) => {
    setSelectedUnits((prev) =>
      prev.includes(unitId) ? prev.filter((id) => id !== unitId) : [...prev, unitId]
    );
  };

  // Add or Edit Item
  const onSubmit = async (data) => {
    const token = localStorage.getItem("access");
    const payload = {
      ...data,
      units: selectedUnits,
      expiry_date: noExpiry ? null : data.expiry_date || null,
    };
    try {
      if (isEdit && selectedItem) {
        await companyAPI.put(`item/${selectedItem.id}/update/`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Item updated successfully");
      } else {
        await companyAPI.post("item/add/", payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Item added successfully");
      }
      reset();
      setSelectedUnits([]);
      setNoExpiry(false);
      setAddEditModal(false);
      getItems();
    } catch (error) {
      toast.error("Failed to save item");
    }
  };

  // Delete Item
  const deleteItem = async (id) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    try {
      const token = localStorage.getItem("access");
      await companyAPI.delete(`item/${id}/delete/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Item deleted successfully");
      getItems();
    } catch (error) {
      toast.error("Failed to delete item");
    }
  };

  // Search filter
  useEffect(() => {
    const filtered = items.filter(
      (item) =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category_name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredItems(filtered);
  }, [searchQuery, items]);

  useEffect(() => {
    getItems();
    getDropDowns();
  }, []);

  return (
    <div className="p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-3 sm:space-y-0">
        <h1 className="text-2xl font-bold text-gray-800">ITEMS</h1>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search items..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button
            onClick={() => openAddEditModal()}
            className="flex items-center justify-center gap-2 bg-blue-600 px-4 py-2 hover:bg-blue-700 transition-colors text-white rounded-lg shadow-sm w-full sm:w-auto font-medium"
          >
            <Plus size={18} />
            Add
          </button>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {addEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-50 w-full sm:w-[90%] md:w-[70%] lg:w-[60%] p-6 rounded-xl shadow-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg sm:text-xl font-semibold mb-4">
              {isEdit ? "Edit Item" : "Add Item"}
            </h2>
            <form className="grid grid-cols-1 md:grid-cols-2 gap-6" onSubmit={handleSubmit(onSubmit)}>
              {/* Left Column */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Name</label>
                  <input
                    {...register("name", { required: "Name is required" })}
                    placeholder="Enter item name"
                    className="w-full border rounded-lg p-2"
                  />
                  {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <textarea
                    {...register("description")}
                    placeholder="Enter item description"
                    className="w-full border rounded-lg p-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <select
                    {...register("category", { required: "Category is required" })}
                    className="w-full border rounded-lg p-2"
                  >
                    <option value="">Select Category</option>
                    {category.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                  {errors.category && <p className="text-red-500 text-sm">{errors.category.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Warehouse</label>
                  <select
                    {...register("warehouse", { required: "Warehouse is required" })}
                    className="w-full border rounded-lg p-2"
                  >
                    <option value="">Select Warehouse</option>
                    {warehouse.map((w) => (
                      <option key={w.id} value={w.id}>{w.name}</option>
                    ))}
                  </select>
                  {errors.warehouse && <p className="text-red-500 text-sm">{errors.warehouse.message}</p>}
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Units</label>
                  <div className="border rounded-lg p-3 max-h-36 overflow-y-auto bg-white space-y-2">
                    {unit.length === 0 && <p className="text-gray-400 text-sm">No units available</p>}
                    {unit.map((u) => (
                      <label key={u.id} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded">
                        <input
                          type="checkbox"
                          checked={selectedUnits.includes(u.id)}
                          onChange={() => toggleUnit(u.id)}
                          className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700">{u.name}</span>
                      </label>
                    ))}
                  </div>
                  {selectedUnits.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {selectedUnits.map((id) => {
                        const found = unit.find((u) => u.id === id);
                        return found ? (
                          <span key={id} className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full">
                            {found.name}
                            <button type="button" onClick={() => toggleUnit(id)} className="hover:text-blue-900">&times;</button>
                          </span>
                        ) : null;
                      })}
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Price</label>
                  <input
                    type="number"
                    step="0.01"
                    {...register("price", { required: "Price is required" })}
                    placeholder="Enter price"
                    className="w-full border rounded-lg p-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Quantity in Stock</label>
                  <input
                    type="number"
                    {...register("quantity_in_stock", { required: "Quantity is required" })}
                    placeholder="Enter quantity"
                    className="w-full border rounded-lg p-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Manufacture Date</label>
                  <input type="date" {...register("manufacture_date", { required: true })} className="w-full border rounded-lg p-2" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-sm font-medium">Expiry Date</label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={noExpiry}
                        onChange={(e) => setNoExpiry(e.target.checked)}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-500">No Expiry</span>
                    </label>
                  </div>
                  {!noExpiry && (
                    <input type="date" {...register("expiry_date")} className="w-full border rounded-lg p-2" />
                  )}
                  {noExpiry && (
                    <p className="text-sm text-gray-400 italic p-2 border rounded-lg bg-gray-50">This item has no expiry date</p>
                  )}
                </div>
              </div>

              <div className="col-span-1 md:col-span-2 mt-6 flex flex-col sm:flex-row justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setAddEditModal(false)}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg w-full sm:w-auto"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg w-full sm:w-auto"
                >
                  {isEdit ? "Update" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Items Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-6">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-xl shadow-md border border-gray-200 p-5 flex flex-col justify-between cursor-pointer transition-all duration-300 transform hover:-translate-y-2 hover:shadow-2xl hover:scale-105"
          >
            <div onClick={() => openViewModal(item)}>
              <div className="flex justify-between items-start">
                <h3 className="font-bold text-lg text-gray-800">{item.name}</h3>
                <span
                  className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    Number(item.quantity_in_stock) > 10
                      ? "bg-green-100 text-green-800"
                      : Number(item.quantity_in_stock) > 0
                      ? "bg-yellow-100 text-yellow-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {Number(item.quantity_in_stock) || 0} in stock
                </span>
              </div>
              <p className="text-sm text-gray-500 mb-3">{item.category_name}</p>
            </div>

            <div className="border-t border-gray-200 pt-4 mt-4 flex justify-between items-center">
              <div>
                <div className="text-sm text-gray-600">Price:</div>
                <div className="font-semibold text-blue-600">₹{item.price}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600">Warehouse:</div>
                <div className="font-medium text-gray-700">{item.warehouse_name}</div>
              </div>
            </div>

            {/* Edit/Delete Buttons */}
            <div className="flex gap-3 mt-4">
              <button
                onClick={(e) => { e.stopPropagation(); openAddEditModal(item); }}
                className="flex-1 flex items-center justify-center gap-2 bg-slate-100 text-slate-700 py-2 rounded-lg hover:bg-slate-200 transition-colors font-medium border border-slate-200"
              >
                <Edit2 size={16} />
                Edit
              </button>

              <button
                onClick={(e) => { e.stopPropagation(); deleteItem(item.id); }}
                className="flex-1 flex items-center justify-center gap-2 bg-red-50 text-red-600 py-2 rounded-lg hover:bg-red-100 transition-colors font-medium border border-red-100"
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Item View Modal */}
      {allView && selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl p-8 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={closeViewModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 bg-gray-100 hover:bg-gray-200 p-2 rounded-full transition-colors"
            >
              <X size={20} />
            </button>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">{selectedItem.name}</h2>
            <p className="text-base text-gray-600 mb-6">{selectedItem.description}</p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 border-t border-gray-200 pt-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-500 font-medium">Category</p>
                <p className="text-lg font-semibold text-gray-800">{selectedItem.category_name}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-500 font-medium">Price</p>
                <p className="text-lg font-semibold text-blue-600">₹{selectedItem.price}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-500 font-medium">In Stock</p>
                <p className="text-lg font-semibold text-gray-800">{selectedItem.quantity_in_stock}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-500 font-medium">Units</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {selectedItem.unit_names && selectedItem.unit_names.length > 0
                    ? selectedItem.unit_names.map((name, i) => (
                        <span key={i} className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full">{name}</span>
                      ))
                    : <span className="text-gray-400">N/A</span>}
                </div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-500 font-medium">Warehouse</p>
                <p className="text-lg font-semibold text-gray-800">{selectedItem.warehouse_name}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-500 font-medium">Manufactured</p>
                <p className="text-lg font-semibold text-gray-800">{new Date(selectedItem.manufacture_date).toLocaleDateString()}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg col-span-2 sm:col-span-1">
                <p className="text-sm text-gray-500 font-medium">Expires</p>
                <p className={`text-lg font-semibold ${selectedItem.expiry_date ? 'text-red-600' : 'text-gray-400'}`}>
                  {selectedItem.expiry_date ? new Date(selectedItem.expiry_date).toLocaleDateString() : 'No Expiry'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Items;
