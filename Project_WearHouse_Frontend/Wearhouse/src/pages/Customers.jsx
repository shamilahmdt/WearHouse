import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { companyAPI } from "../config/axiosCompany";
import toast from "react-hot-toast";

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  /* Fetch customers */
  const fetchCustomers = async () => {
    try {
      const token = localStorage.getItem("access");
      const res = await companyAPI.get("customer/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCustomers(res.data.data || []);
    } catch (error) {
      toast.error("Failed to fetch customers");
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  /* Open modal for Add/Edit */
  const openModal = (customer = null) => {
    setSelectedCustomer(customer);
    if (customer) {
      setValue("name", customer.name);
      setValue("email", customer.email);
      setValue("phone", customer.phone);
      setValue("address", customer.address);
    } else {
      reset();
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setSelectedCustomer(null);
    reset();
    setModalOpen(false);
  };

  /* Add or Update customer */
  const onSubmit = async (data) => {
    try {
      const token = localStorage.getItem("access");
      if (selectedCustomer) {
        await companyAPI.put(`customer/${selectedCustomer.id}/update/`, data, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Customer updated successfully!");
      } else {
        await companyAPI.post("customer/add/", data, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Customer added successfully!");
      }
      closeModal();
      fetchCustomers();
    } catch (error) {
      toast.error("Failed to save customer");
    }
  };

  /* Delete customer */
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this customer?")) {
      try {
        const token = localStorage.getItem("access");
        await companyAPI.delete(`customer/${id}/delete/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Customer deleted successfully!");
        fetchCustomers();
      } catch (error) {
        toast.error("Failed to delete customer");
      }
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">

      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-purple-700">👥 Customers</h1>
        <button
          onClick={() => openModal()}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition font-semibold"
        >
          <span className="mr-2">{selectedCustomer ? "Edit Customer" : "Add Customer"}</span>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      {/* Modal Form */}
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
            <h2 className="text-xl font-semibold mb-4">{selectedCustomer ? "Edit Customer" : "Add Customer"}</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold mb-1">Name</label>
                  <input
                    type="text"
                    {...register("name", { required: "Name is required" })}
                    className="border p-2 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
                </div>

                <div>
                  <label className="block font-semibold mb-1">Email</label>
                  <input
                    type="email"
                    {...register("email", { required: "Email is required" })}
                    className="border p-2 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
                </div>

                <div>
                  <label className="block font-semibold mb-1">Phone</label>
                  <input
                    type="text"
                    {...register("phone", { required: "Phone is required" })}
                    className="border p-2 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>}
                </div>

                <div>
                  <label className="block font-semibold mb-1">Address</label>
                  <textarea
                    {...register("address", { required: "Address is required" })}
                    className="border p-2 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address.message}</p>}
                </div>
              </div>

              <button
                type="submit"
                className="px-6 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition font-semibold"
              >
                💾 {selectedCustomer ? "Update Customer" : "Save Customer"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Customer List */}
      <h2 className="text-3xl font-bold text-purple-700 mt-6 mb-4 text-center">📜 Customer List</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
        {customers.length === 0 ? (
          <p className="text-gray-500 col-span-full text-center">No customers found.</p>
        ) : (
          customers.map((c) => (
            <div
              key={c.id}
              className="bg-white p-5 rounded-2xl shadow-lg hover:shadow-2xl transition border-l-4 border-purple-500 relative"
            >
              <h3 className="text-xl font-semibold text-purple-700 mb-2">{c.name}</h3>
              <p>📧 Email: <span className="font-medium">{c.email}</span></p>
              <p>📞 Phone: <span className="font-medium">{c.phone}</span></p>
              <p>🏠 Address: <span className="font-medium">{c.address}</span></p>

              {/* Edit & Delete Buttons */}
              <div className="absolute top-4 right-4 flex space-x-2">
                <button
                  onClick={() => openModal(c)}
                  className="text-blue-600 hover:text-blue-800 transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(c.id)}
                  className="text-red-600 hover:text-red-800 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Customers;
