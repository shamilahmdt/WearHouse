import React, { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { companyAPI } from "../config/axiosCompany";
import toast from "react-hot-toast";
import { Plus, X, Save, FileText, CreditCard, Truck, Trash2, Receipt, Calendar } from "lucide-react";

const SalesOrders = () => {
  const [customers, setCustomers] = useState([]);
  const [items, setItems] = useState([]);
  const [bills, setBills] = useState([]);
  const [deleteModal, setDeleteModal] = useState({ open: false, bill_id: null });
  const [showForm, setShowForm] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      customer: "",
      is_delivered: false,
      payment_method: "CASH",
      tax: 0,
      discount: 0,
      items: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  useEffect(() => {
    getDropdowns();
    fetchBills();
  }, []);

  const getDropdowns = async () => {
    try {
      const token = localStorage.getItem("access");
      const [custRes, itemRes] = await Promise.all([
        companyAPI.get("customer/", { headers: { Authorization: `Bearer ${token}` } }),
        companyAPI.get("item/", { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      setCustomers(custRes.data.data || []);
      setItems(itemRes.data.data || []);
    } catch (error) {
      toast.error("Failed to fetch dropdown data");
    }
  };

  const fetchBills = async () => {
    try {
      const token = localStorage.getItem("access");
      const res = await companyAPI.get("salesbill/", { headers: { Authorization: `Bearer ${token}` } });
      setBills(res.data.data || []);
    } catch (error) {
      toast.error("Failed to fetch sales bills");
    }
  };

  const addItem = () => append({ item: "", quantity: 1, unit_price: 0, tax_rate: 0, discount: 0 });

  const formatNumber = (value) => (Number(value) || 0).toFixed(2);

  const calculateItemTotal = (item) => {
    const qty = Number(item?.quantity) || 0;
    const price = Number(item?.unit_price) || 0;
    const subtotal = qty * price;
    const discount = (subtotal * (Number(item?.discount) || 0)) / 100;
    const tax = ((subtotal - discount) * (Number(item?.tax_rate) || 0)) / 100;
    return subtotal - discount + tax;
  };

  const calculateBillTotals = () => {
    const allItems = watch("items") || [];
    let subtotal = 0;
    let totalDiscount = 0;
    let totalTax = 0;
    let grandTotal = 0;

    allItems.forEach(item => {
      const qty = Number(item.quantity) || 0;
      const price = Number(item.unit_price) || 0;
      const itemSubtotal = qty * price;
      const itemDisc = (itemSubtotal * (Number(item.discount) || 0)) / 100;
      const itemTax = ((itemSubtotal - itemDisc) * (Number(item.tax_rate) || 0)) / 100;
      
      subtotal += itemSubtotal;
      totalDiscount += itemDisc;
      totalTax += itemTax;
      grandTotal += (itemSubtotal - itemDisc + itemTax);
    });

    return { subtotal, totalDiscount, totalTax, grandTotal };
  };

  const onSubmit = async (data) => {
    if (!data.items || data.items.length === 0) {
      toast.error("Please add at least one item");
      return;
    }

    try {
      const payload = {
        customer: data.customer,
        is_delivered: data.is_delivered,
        payment_method: data.payment_method,
        tax: Number(data.tax) || 0,
        discount: Number(data.discount) || 0,
        items: data.items.map((i) => ({
          item: i.item,
          quantity: Number(i.quantity),
          unit_price: Number(i.unit_price),
          tax_rate: Number(i.tax_rate) || 0,
          discount: Number(i.discount) || 0,
        })),
      };

      await companyAPI.post("salesbill/add/", payload, {
        headers: { Authorization: `Bearer ${localStorage.getItem("access")}` },
      });

      toast.success("Sales Bill Created Successfully!");
      reset();
      setShowForm(false);
      fetchBills();
    } catch (err) {
      console.error(err.response?.data || err);
      toast.error("Error creating sales bill");
    }
  };

  const confirmDelete = (billId) => setDeleteModal({ open: true, bill_id: billId });

  const deleteBill = async () => {
    try {
      const token = localStorage.getItem("access");
      await companyAPI.delete(`sales-bill/delete/${deleteModal.bill_id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Sales Bill deleted successfully");
      fetchBills();
      setDeleteModal({ open: false, bill_id: null });
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete sales bill");
      setDeleteModal({ open: false, bill_id: null });
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header + Add Sales Bill Button */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Receipt size={24} /> Sales Orders
        </h1>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-500 text-white font-bold rounded-full shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300"
        >
          <Plus size={18} />
          <span>Add Sales Bill</span>
        </button>
      </div>

      {/* Create Sales Bill Form Modal */}
      {showForm && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 p-4">
          <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-4xl overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-purple-700 flex items-center gap-2">
                <FileText size={24} /> Create Sales Bill
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="text-red-500 hover:text-red-700 transition"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Customer & Payment */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium mb-1">Customer</label>
                  <select {...register("customer", { required: "Customer is required" })} className="border p-2 w-full rounded">
                    <option value="">Select Customer</option>
                    {customers.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
                  </select>
                  {errors.customer && <p className="text-red-500 text-sm mt-1">{errors.customer.message}</p>}
                </div>

                <div>
                  <label className="block font-medium mb-1 flex items-center gap-1">
                    <CreditCard size={14} /> Payment Method
                  </label>
                  <select {...register("payment_method")} className="border p-2 w-full rounded">
                    <option value="CASH">Cash</option>
                    <option value="CARD">Card</option>
                    <option value="ONLINE">Online</option>
                  </select>
                </div>

                <div className="flex items-center mt-4 md:mt-0">
                  <label className="font-medium mr-2 flex items-center gap-1">
                    <Truck size={14} /> Delivered
                  </label>
                  <input type="checkbox" {...register("is_delivered")} className="h-5 w-5 text-green-600" />
                </div>
              </div>

              {/* Global Tax & Discount inputs removed - using item level instead. */}

              {/* Items */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xl font-semibold text-blue-600">Items</h3>
                  <button type="button" onClick={addItem} className="flex items-center gap-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition">
                    <Plus size={16} /> Add Item
                  </button>
                </div>
                {fields.length > 0 && (
                  <table className="w-full border-collapse border border-gray-300">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="p-2 border">Item</th>
                        <th className="p-2 border">Quantity</th>
                        <th className="p-2 border">Unit Price</th>
                        <th className="p-2 border">Tax (%)</th>
                        <th className="p-2 border">Disc (%)</th>
                        <th className="p-2 border">Total</th>
                        <th className="p-2 border">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fields.map((field, index) => {
                        const item = watch(`items.${index}`);
                        const total = calculateItemTotal(item);
                        return (
                          <tr key={field.id}>
                            <td className="border p-2">
                              <select 
                                {...register(`items.${index}.item`, { 
                                  required: "Item is required",
                                  onChange: (e) => {
                                    const selectedItemId = parseInt(e.target.value);
                                    const selectedItem = items.find(i => i.id === selectedItemId);
                                    if (selectedItem) {
                                      setValue(`items.${index}.unit_price`, selectedItem.price ? parseFloat(selectedItem.price) : 0);
                                    }
                                  }
                                })} 
                                className="border p-1 w-full rounded"
                              >
                                <option value="">Select Item</option>
                                {items.map((i) => (<option key={i.id} value={i.id}>{i.name}</option>))}
                              </select>
                              {errors.items?.[index]?.item && <p className="text-red-500 text-sm mt-1">{errors.items[index].item.message}</p>}
                            </td>
                            <td className="border p-2">
                              <input type="number" {...register(`items.${index}.quantity`, { required: "Quantity required", min: 1, valueAsNumber: true })} className="border p-1 w-full rounded" />
                            </td>
                            <td className="border p-2">
                              <input type="number" step="0.01" {...register(`items.${index}.unit_price`, { required: "Unit price required", min: 0, valueAsNumber: true })} className="border p-1 w-full rounded" />
                            </td>
                            <td className="border p-2">
                              <input type="number" step="0.01" {...register(`items.${index}.tax_rate`, { min: 0, valueAsNumber: true })} className="border p-1 w-16 rounded bg-gray-50" placeholder="0" />
                            </td>
                            <td className="border p-2">
                              <input type="number" step="0.01" {...register(`items.${index}.discount`, { min: 0, valueAsNumber: true })} className="border p-1 w-16 rounded bg-gray-50" placeholder="0" />
                            </td>
                            <td className="border p-2 text-center font-semibold">{formatNumber(total)}</td>
                            <td className="border p-2 text-center">
                              <button type="button" className="text-red-500 hover:text-red-700 flex items-center gap-1 mx-auto" onClick={() => remove(index)}>
                                <Trash2 size={14} /> Remove
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="flex justify-between items-center mt-4">
                <div className="text-right flex-1 pr-6 border-r border-gray-200 mr-6 text-sm text-gray-600">
                  <p>Subtotal: <span className="font-semibold">{formatNumber(calculateBillTotals().subtotal)}</span></p>
                  <p className="text-red-500">Discount: <span className="font-semibold">- {formatNumber(calculateBillTotals().totalDiscount)}</span></p>
                  <p className="text-blue-500">Tax: <span className="font-semibold">+ {formatNumber(calculateBillTotals().totalTax)}</span></p>
                </div>
                <div className="text-xl font-bold text-purple-700 mr-6">
                  Total: {formatNumber(calculateBillTotals().grandTotal)}
                </div>
                <button type="submit" className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition">
                  <Save size={16} /> Save Sales Bill
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Display Fetched Bills */}
      <h2 className="text-3xl font-bold text-purple-700 mt-10 mb-4 text-center flex items-center justify-center gap-2">
        <FileText size={28} /> Sales Bills
      </h2>
      {bills.map((bill) => (
        <div key={bill.id} className="bg-white p-5 rounded-2xl shadow-lg hover:shadow-2xl transition mb-6 border-l-4 border-purple-500">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-xl text-purple-700">SO#{bill.id} - {bill.customer_name}</h3>
            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${bill.is_delivered ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
              {bill.is_delivered ? "Delivered" : "Pending"}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3 text-gray-700">
            <p className="flex items-center gap-1"><CreditCard size={14} /> Payment: <span className="font-medium">{bill.payment_method}</span></p>
            <p className="flex items-center gap-1"><Calendar size={14} /> Date: <span className="font-medium">{new Date(bill.date).toLocaleDateString()}</span></p>
            <p>Tax: <span className="font-medium">{Number(bill.tax_amount || 0).toFixed(2)}</span></p>
            <p>Discount: <span className="font-medium">{Number(bill.discount_amount || 0).toFixed(2)}</span></p>
          </div>

          <div className="overflow-x-auto mb-3">
            <table className="w-full text-left border-collapse border border-gray-200 rounded-lg">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border p-2">Item</th>
                  <th className="border p-2 text-center">Qty</th>
                  <th className="border p-2 text-right">Unit Price</th>
                  <th className="border p-2 text-center">Tax / Disc</th>
                  <th className="border p-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {bill.items.map((i) => {
                  const qty = Number(i.quantity) || 0;
                  const price = Number(i.unit_price) || 0;
                  return (
                    <tr key={i.id} className="hover:bg-gray-50">
                      <td className="border p-2">{i.item_name}</td>
                      <td className="border p-2 text-center">{qty}</td>
                      <td className="border p-2 text-right">{formatNumber(price)}</td>
                      <td className="border p-2 text-center text-sm text-gray-500">
                        {Number(i.tax_rate) > 0 || Number(i.discount) > 0 ? (
                           <span>Tax: {i.tax_rate}% | Disc: {i.discount}%</span>
                        ) : (
                           "-"
                        )}
                      </td>
                      <td className="border p-2 text-right font-medium">{formatNumber(i.total_price || (qty * price))}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex justify-between items-center mt-3">
            <div className="text-lg font-semibold text-purple-700">Total: {Number(bill.total || 0).toFixed(2)}</div>
            <button onClick={() => confirmDelete(bill.id)} className="flex items-center gap-1 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition">
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </div>
      ))}

      {/* Delete Confirmation Modal */}
      {deleteModal.open && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg w-96 text-center">
            <h3 className="text-xl font-bold mb-4 text-red-600">Confirm Deletion</h3>
            <p className="mb-6">Are you sure you want to delete this sales bill?</p>
            <div className="flex justify-center gap-4">
              <button onClick={() => setDeleteModal({ open: false, billId: null })} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">Cancel</button>
              <button onClick={deleteBill} className="flex items-center gap-1 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600">
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesOrders;
