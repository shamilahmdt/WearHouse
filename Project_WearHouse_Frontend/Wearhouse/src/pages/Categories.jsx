import React, { useEffect, useState } from "react";
import { companyAPI } from "../config/axiosCompany";
import toast from "react-hot-toast";
import { useForm } from "react-hook-form";
import { X } from "lucide-react";

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [statusOptions, setStatusOptions] = useState([]);
  const [addCategory, setAddCategory] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [categoryItems, setCategoryItems] = useState([]);
  const [showItemsModal, setShowItemsModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  // Add / Edit category
  const onSubmit = async (data) => {
    try {
      const token = localStorage.getItem("access");
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("description", data.description || "");
      formData.append("status", data.status);
      if (data.icon && data.icon[0]) formData.append("icon", data.icon[0]);

      if (selectedCategory) {
        await companyAPI.put(`category/${selectedCategory.id}/update/`, formData, {
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" },
        });
        toast.success("Category updated successfully");
      } else {
        await companyAPI.post("category/add/", formData, {
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" },
        });
        toast.success("Category added successfully");
      }

      setAddCategory(false);
      setSelectedCategory(null);
      reset();
      getCategory();
    } catch (error) {
      toast.error("Failed to save category");
    }
  };

  // Fetch categories
  const getCategory = async () => {
    try {
      const token = localStorage.getItem("access");
      const response = await companyAPI.get("category/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCategories(response.data.data);
      setStatusOptions(response.data.status_choices || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch categories");
    }
  };

  // Fetch category items
  const getCategoryItems = async (categoryId) => {
    try {
      const token = localStorage.getItem("access");
      const response = await companyAPI.get(`item/?category=${categoryId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCategoryItems(response.data.data);
      setShowItemsModal(true);
      setSearchQuery("");
    } catch (error) {
      toast.error("Failed to fetch items for this category");
    }
  };

  const handleCategoryClick = (category) => {
    getCategoryItems(category.id);
    setSelectedCategory(category);
  };

  // Edit category
  const handleEditCategory = (category) => {
    setSelectedCategory(category);
    setAddCategory(true);
    reset({
      name: category.name,
      description: category.description,
      status: category.status,
    });
  };

  // Delete category
  const handleDeleteCategory = async (categoryId) => {
    if (!confirm("Are you sure you want to delete this category?")) return;
    try {
      const token = localStorage.getItem("access");
      await companyAPI.delete(`category/${categoryId}/delete/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Category deleted successfully");
      getCategory();
    } catch (error) {
      toast.error("Failed to delete category");
    }
  };

  useEffect(() => {
    getCategory();
  }, []);

  const filteredItems = categoryItems.filter((item) =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">CATEGORIES</h1>
        <button
          onClick={() => setAddCategory(true)}
          className="px-4 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition text-sm"
        >
          + Add Category
        </button>
      </div>

      {/* Add/Edit Category Modal */}
      {addCategory && (
        <div className="fixed inset-0 flex justify-center items-center z-40 bg-black bg-opacity-50">
          <div className="p-6 bg-white rounded-xl shadow-2xl w-[70%]">
            <h2 className="text-lg font-semibold mb-4 text-gray-800">
              {selectedCategory ? "Edit Category" : "Add Category"}
            </h2>
            <form
              className="grid grid-cols-2 gap-6"
              onSubmit={handleSubmit(onSubmit)}
              encType="multipart/form-data"
            >
              <div>
                <label className="block text-sm font-medium mb-1">Category Name</label>
                <input
                  type="text"
                  {...register("name", { required: "Category name is required" })}
                  className="w-full border rounded-md p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                />
                {errors.name && (
                  <p className="text-sm text-red-500">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  {...register("description")}
                  className="w-full border rounded-md p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Image</label>
                <input
                  type="file"
                  accept="image/*"
                  {...register("icon")}
                  className="block w-full text-sm text-gray-700"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Status</label>
                <select
                  {...register("status", { required: "Status is required" })}
                  className="w-full border rounded-md px-2 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="">Select Status</option>
                  {statusOptions.map((item, index) => (
                    <option key={index} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
                {errors.status && (
                  <p className="text-red-500 text-sm">{errors.status.message}</p>
                )}
              </div>

              <div className="col-span-2 flex justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setAddCategory(false);
                    setSelectedCategory(null);
                    reset();
                  }}
                  className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 transition text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition text-sm font-medium"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {categories.map((category) => (
          <div
            key={category.id}
            className="bg-white p-5 rounded-xl shadow-md hover:shadow-xl border border-gray-100 transition flex flex-col justify-between h-60"
          >
            <div onClick={() => handleCategoryClick(category)} className="cursor-pointer">
              <div className="flex items-center justify-between mb-4">
                {category.icon ? (
                  <img
                    src={category.icon}
                    alt={category.name}
                    className="w-10 h-10 object-contain rounded-full"
                  />
                ) : (
                  <div className="w-10 h-10 bg-gray-200 rounded-full" />
                )}
                <span
                  className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    category.status === "active"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {category.status}
                </span>
              </div>
              <h4 className="font-semibold text-gray-800 text-lg mb-2">
                {category.name}
              </h4>
              <p className="text-sm text-gray-600 line-clamp-3">
                {category.description}
              </p>
            </div>

            <div className="flex justify-between items-center mt-4">
              <p className="text-base font-semibold text-blue-600">
                {category.items_count || 0} items
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEditCategory(category)}
                  className="px-3 py-1 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition text-sm"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteCategory(category.id)}
                  className="px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 transition text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Category Items Modal */}
      {showItemsModal && selectedCategory && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 shadow-2xl w-full sm:w-[90%] md:w-[70%] lg:w-[60%] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4 border-b pb-3 gap-4 flex-wrap">
              <h2 className="text-xl font-semibold text-gray-800 flex-1">
                📦 Items in{" "}
                <span className="text-blue-600">{selectedCategory.name}</span>
              </h2>
              <input
                type="text"
                placeholder="Search items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="border rounded-md p-2 flex-1 min-w-[200px] max-w-md focus:ring-2 focus:ring-blue-400 outline-none"
              />
              <button
                onClick={() => setShowItemsModal(false)}
                className="text-red-500 font-bold text-2xl hover:text-red-700 transition"
              >
                <X />
              </button>
            </div>

            {filteredItems.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 border border-gray-200 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 bg-white flex flex-col justify-between"
                  >
                    <h3 className="font-semibold text-lg text-gray-900 mb-2">
                      {item.name}
                    </h3>
                    <p className="text-gray-600 text-sm mb-3 line-clamp-3">
                      {item.description || "No description available"}
                    </p>
                    <div className="flex justify-between items-center text-sm text-gray-700 font-medium">
                      <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full">
                        Stock: {item.quantity_in_stock}
                      </span>
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                        ₹{item.price}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center mt-10">
                No items match your search
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
