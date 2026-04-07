import React, { useEffect, useState } from "react";
import { companyAPI } from "../config/axiosCompany";
import toast from "react-hot-toast";
import { useForm } from "react-hook-form";

const Suppliers = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  /* Fetch all suppliers */
  const getSuppliers = async () => {
    try {
      const token = localStorage.getItem("access");
      const response = await companyAPI.get("supplier/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSuppliers(response.data.data);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch suppliers");
    }
  };

  useEffect(() => {
    getSuppliers();
  }, []);

  /* Open modal for Add/Edit */
  const openModal = (supplier = null) => {
    setSelectedSupplier(supplier);
    if (supplier) {
      // Populate form with supplier data for editing
      setValue("name", supplier.name);
      setValue("email", supplier.email);
      setValue("phone", supplier.phone);
      setValue("address", supplier.address);
    } else {
      reset();
    }
    setModalOpen(true);
  };

  /* Close modal */
  const closeModal = () => {
    setSelectedSupplier(null);
    reset();
    setModalOpen(false);
  };

  /* Add or Update supplier */
  const onSubmit = async (data) => {
    try {
      const token = localStorage.getItem("access");
      if (selectedSupplier) {
        // Update supplier
        await companyAPI.put(`supplier/${selectedSupplier.id}/update/`, data, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Supplier updated successfully");
      } else {
        // Add supplier
        await companyAPI.post("supplier/add/", data, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Supplier added successfully");
      }
      closeModal();
      getSuppliers();
    } catch (error) {
      toast.error("Failed to save supplier");
    }
  };

  /* Delete supplier */
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this supplier?")) {
      try {
        const token = localStorage.getItem("access");
        await companyAPI.delete(`supplier/${id}/delete/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Supplier deleted successfully");
        getSuppliers();
      } catch (error) {
        toast.error("Failed to delete supplier");
      }
    }
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">SUPPLIERS</h1>
        <button
          onClick={() => openModal()}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Add Supplier
        </button>
      </div>

      {/* Modal for Add/Edit */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-2xl shadow-lg w-full max-w-2xl p-6 relative">
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none"
                   viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <h2 className="text-xl font-semibold mb-4">{selectedSupplier ? "Edit Supplier" : "Add Supplier"}</h2>
            <form className="grid grid-cols-1 md:grid-cols-2 gap-4" onSubmit={handleSubmit(onSubmit)}>
              <div>
                <label className="block text-sm font-medium mb-1">Supplier Name</label>
                <input
                  type="text"
                  {...register("name", { required: "Supplier name is required" })}
                  className="w-full border rounded-lg p-2"
                />
                {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  {...register("email", { required: "Email is required" })}
                  className="w-full border rounded-lg p-2"
                />
                {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Phone</label>
                <input
                  type="text"
                  {...register("phone", { required: "Phone number is required" })}
                  className="w-full border rounded-lg p-2"
                />
                {errors.phone && <p className="text-sm text-red-500">{errors.phone.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Address</label>
                <textarea
                  {...register("address", { required: "Address is required" })}
                  className="w-full border rounded-lg p-2"
                />
                {errors.address && <p className="text-sm text-red-500">{errors.address.message}</p>}
              </div>

              <div className="col-span-1 md:col-span-2 flex justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                >
                  {selectedSupplier ? "Update" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Suppliers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
        {suppliers.map((supplier) => (
          <div key={supplier.id} className="bg-white p-6 rounded-xl shadow-md border hover:shadow-lg transition-shadow relative">
            <h4 className="font-semibold text-gray-800 mb-2">{supplier.name}</h4>
            <p className="text-sm text-gray-600">{supplier.email}</p>
            <p className="text-sm text-gray-600">{supplier.phone}</p>
            <p className="text-sm text-gray-600">{supplier.address}</p>

            {/* Edit & Delete Buttons */}
            <div className="absolute top-4 right-4 flex space-x-2">
              <button
                onClick={() => openModal(supplier)}
                className="text-blue-600 hover:text-blue-800 transition-colors"
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(supplier.id)}
                className="text-red-600 hover:text-red-800 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Suppliers;
