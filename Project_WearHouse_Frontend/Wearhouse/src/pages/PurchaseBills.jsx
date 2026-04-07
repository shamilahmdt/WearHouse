import React, { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { companyAPI } from "../config/axiosCompany";
import toast from "react-hot-toast";
import { Plus, X, Save, FileText, Calendar, Building2, Warehouse, StickyNote, Pencil, Trash2, Receipt } from "lucide-react";

const STATUS_OPTIONS = ["Pending", "Paid", "Partially Paid", "Cancelled"];

const PurchaseBills = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [items, setItems] = useState([]);
  const [bills, setBills] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedBill, setSelectedBill] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const { register, handleSubmit, reset, control, watch, setValue, formState: { errors } } = useForm({
    defaultValues: {
      bill_date: "",
      due_date: "",
      supplier: "",
      warehouse: "",
      status: "Pending",
      notes: "",
      items: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  useEffect(() => {
    fetchDropdowns();
    fetchBills();
  }, []);

  const fetchDropdowns = async () => {
    try {
      const token = localStorage.getItem("access");
      const [supp, warehouseRes, itemRes] = await Promise.all([
        companyAPI.get("supplier/", { headers: { Authorization: `Bearer ${token}` } }),
        companyAPI.get("warehouse/", { headers: { Authorization: `Bearer ${token}` } }),
        companyAPI.get("item/", { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      setSuppliers(supp.data.data || []);
      setWarehouses(warehouseRes.data.data || []);
      setItems(itemRes.data.data || []);
    } catch {
      toast.error("Failed to fetch dropdown data");
    }
  };

  const fetchBills = async () => {
    try {
      const token = localStorage.getItem("access");
      const res = await companyAPI.get("purchase-bill/", { headers: { Authorization: `Bearer ${token}` } });
      setBills(res.data.data || []);
    } catch {
      toast.error("Failed to fetch bills");
    }
  };

  const addItem = () => {
    append({ item: "", quantity: 1, unit_price: 0, discount: 0, tax_rate: 0, total_price: 0 });
  };

  const calculateTotal = (index) => {
    const currentItem = watch(`items.${index}`);
    if (!currentItem) return 0;
    const subtotal = currentItem.quantity * currentItem.unit_price;
    const discountAmount = subtotal * (currentItem.discount / 100);
    const subtotalAfterDiscount = subtotal - discountAmount;
    const taxAmount = subtotalAfterDiscount * (currentItem.tax_rate / 100);
    return subtotalAfterDiscount + taxAmount;
  };

  const onSubmit = async (data) => {
    try {
      const itemsPayload = data.items.map((i) => {
        const subtotal = parseFloat(i.quantity) * parseFloat(i.unit_price);
        const discountAmount = subtotal * (parseFloat(i.discount) / 100);
        return {
          item: parseInt(i.item),
          quantity: parseFloat(i.quantity),
          unit_price: parseFloat(i.unit_price),
          discount: discountAmount,
          tax_rate: parseFloat(i.tax_rate) || 0,
          total_price: 0,
        };
      });

      const payload = {
        bill_date: data.bill_date,
        due_date: data.due_date || null,
        supplier: parseInt(data.supplier),
        warehouse: data.warehouse ? parseInt(data.warehouse) : null,
        status: data.status || "Pending",
        notes: data.notes,
        items: itemsPayload,
      };

      let res;
      if (isEditing && selectedBill.status !== "Cancelled") {
        // Update existing bill - stays with same ID and same Bill Number
        res = await companyAPI.patch(`purchase-bill/${selectedBill.id}/update/`, payload);
      } else if (isEditing && selectedBill.status === "Cancelled") {
        // Edit cancelled bill -> Create a new record BUT with same Bill Number
        try {
          const token = localStorage.getItem("access");
          // 1. First rename the original bill's number to free it up
          await companyAPI.patch(
            `purchase-bill/${selectedBill.id}/update/`, 
            { bill_number: `${selectedBill.bill_number}-OLD` },
            { headers: { Authorization: `Bearer ${token}` } }
          );
          
          // 2. Create the new bill with the same original bill number
          payload.bill_number = selectedBill.bill_number;
          res = await companyAPI.post("purchase-bill/add/", payload);
        } catch (error) {
          console.error("Failed to swap bill number during edit:", error);
          // Fallback: create with new number if rename fails
          res = await companyAPI.post("purchase-bill/add/", payload);
        }
      } else {
        // Fresh creation
        res = await companyAPI.post("purchase-bill/add/", payload);
      }

      if (res.data.status_code === 6000) {
        if (isEditing && selectedBill.status === "Cancelled") {
           toast.success("New Edited Version Created!");
        } else if (isEditing) {
           toast.success("Purchase Bill Updated Successfully!");
        } else {
           toast.success("Purchase Bill Created Successfully!");
        }
        
        reset({
          bill_date: "",
          due_date: "",
          supplier: "",
          warehouse: "",
          status: "Pending",
          notes: "",
          items: [],
        });
        setShowForm(false);
        setIsEditing(false);
        setSelectedBill(null);
        fetchBills();
      } else {
        console.error("Server error:", res.data);
        toast.error(res.data.message || "Error creating purchase bill");
      }
    } catch (err) {
      console.error("Full error:", err);
      toast.error("Error creating purchase bill");
    }
  };

  const handleEditClick = (bill) => {
    setIsEditing(true);
    setSelectedBill(bill);
    
    // Reset form with bill data
    reset({
      bill_date: bill.bill_date,
      due_date: bill.due_date || "",
      supplier: bill.supplier,
      warehouse: bill.warehouse || "",
      status: bill.status,
      notes: bill.status === "Cancelled" 
        ? (bill.notes ? `${bill.notes}\n[Edited from #${bill.bill_number}]` : `[Edited from #${bill.bill_number}]`)
        : bill.notes,
      items: bill.items.map(item => ({
        item: item.item,
        quantity: item.quantity,
        unit_price: item.unit_price,
        discount: (parseFloat(item.discount) / (parseFloat(item.quantity) * parseFloat(item.unit_price))) * 100 || 0,
        tax_rate: item.tax_rate,
        total_price: item.total_price
      }))
    });
    
    setShowForm(true);
  };

  const handleStatusUpdate = async (billId, status) => {
    try {
      const token = localStorage.getItem("access");
      await companyAPI.patch(
        `purchase-bill/${billId}/update-status/`,
        { status: status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchBills();
    } catch (err) {
      console.error(err.response?.data || err);
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async (billId) => {
    if (!window.confirm("Are you sure you want to delete this purchase bill?")) return;

    try {
      const token = localStorage.getItem("access");
      await companyAPI.delete(`purchase-bill/${billId}/delete/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Purchase Bill deleted successfully!");
      fetchBills();
    } catch (err) {
      console.error(err.response?.data || err);
      toast.error("Failed to delete purchase bill");
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* ADD BILL BUTTON */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Receipt size={24} /> Purchase Bills
        </h1>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-500 text-white font-bold rounded-full shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300"
        >
          <Plus size={18} />
          <span>Add Purchase Bill</span>
        </button>
      </div>

      {/* CREATE BILL MODAL */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 shadow-2xl rounded-2xl w-full sm:w-[90%] md:w-[80%] max-h-[90vh] overflow-y-auto relative">
            <button
               onClick={() => {
                 setShowForm(false);
                 setIsEditing(false);
                 setSelectedBill(null);
                 reset({
                   bill_date: "",
                   due_date: "",
                   supplier: "",
                   warehouse: "",
                   status: "Pending",
                   notes: "",
                   items: [],
                 });
               }}
              className="absolute top-4 right-4 text-red-500 hover:text-red-700 transition"
            >
              <X size={24} />
            </button>

            <h2 className="text-3xl font-bold text-purple-700 mb-6 text-center flex items-center justify-center gap-2">
              <FileText size={28} /> {isEditing && selectedBill.status !== "Cancelled" ? "Edit Purchase Bill" : isEditing ? "Create New Version from Cancelled Bill" : "Create Purchase Bill"}
            </h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* BILL INFO - no bill_number field, auto-generated */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1 font-semibold flex items-center gap-1">
                    <Calendar size={14} /> Bill Date
                  </label>
                  <input type="date" className="border p-2 rounded w-full" {...register("bill_date", { required: true })} />
                </div>
                <div>
                  <label className="block mb-1 font-semibold flex items-center gap-1">
                    <Calendar size={14} /> Due Date
                  </label>
                  <input type="date" className="border p-2 rounded w-full" {...register("due_date")} />
                </div>
                <div>
                  <label className="block mb-1 font-semibold flex items-center gap-1">
                    <Building2 size={14} /> Supplier
                  </label>
                  <select className="border p-2 rounded w-full" {...register("supplier", { required: true })}>
                    <option value="">Select Supplier</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block mb-1 font-semibold flex items-center gap-1">
                    <Warehouse size={14} /> Warehouse
                  </label>
                  <select className="border p-2 rounded w-full" {...register("warehouse")}>
                    <option value="">Select Warehouse</option>
                    {warehouses.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block mb-1 font-semibold">Status</label>
                  <select className="border p-2 rounded w-full" {...register("status")}>
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block mb-1 font-semibold flex items-center gap-1">
                  <StickyNote size={14} /> Notes
                </label>
                <textarea className="border p-2 rounded w-full resize-none" rows={3} {...register("notes")} />
              </div>

              {/* ITEMS TABLE */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xl font-semibold text-blue-600">Items</h3>
                  <button
                    type="button"
                    onClick={addItem}
                    className="flex items-center gap-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                  >
                    <Plus size={16} /> Add Item
                  </button>
                </div>

                {fields.length > 0 && (
                  <table className="w-full border-collapse border border-gray-300">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="border p-2">Item</th>
                        <th className="border p-2">Qty</th>
                        <th className="border p-2">Unit Price</th>
                        <th className="border p-2">Discount %</th>
                        <th className="border p-2">Tax %</th>
                        <th className="border p-2">Total</th>
                        <th className="border p-2">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fields.map((field, index) => (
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
                            <input type="number" {...register(`items.${index}.quantity`, { valueAsNumber: true })} className="border p-1 w-full rounded" />
                          </td>
                          <td className="border p-2">
                            <input type="number" {...register(`items.${index}.unit_price`, { valueAsNumber: true })} className="border p-1 w-full rounded" />
                          </td>
                          <td className="border p-2">
                            <input type="number" step="0.01" {...register(`items.${index}.discount`, { valueAsNumber: true })} className="border p-1 w-full rounded" placeholder="%" />
                          </td>
                          <td className="border p-2">
                            <input type="number" step="0.01" {...register(`items.${index}.tax_rate`, { valueAsNumber: true })} className="border p-1 w-full rounded" />
                          </td>
                          <td className="border p-2 font-semibold">{calculateTotal(index).toFixed(2)}</td>
                          <td className="border p-2">
                            <button type="button" className="text-red-500 hover:text-red-700 flex items-center gap-1" onClick={() => remove(index)}>
                              <Trash2 size={14} /> Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="flex justify-end mt-6">
                <button type="submit" className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition">
                  <Save size={16} /> Save Bill
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATED BILLS */}
      <h2 className="text-3xl font-bold text-purple-700 mt-10 mb-6 text-center flex items-center justify-center gap-2">
        <FileText size={28} /> Created Purchase Bills
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        {bills.map((bill) => (
          <div
            key={bill.id}
            className={`bg-white p-6 rounded-2xl shadow-lg hover:shadow-2xl transition border-l-4 ${
              bill.status === "Cancelled" ? "border-gray-400 opacity-60 grayscale-[0.5]" : "border-purple-500"
            }`}
          >
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-xl font-bold text-purple-700 flex items-center gap-2">
                Bill #{bill.bill_number}
                {bill.notes?.includes("[Edited from #") && (
                  <span className="text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full uppercase tracking-wider">Edited</span>
                )}
              </h3>
              <span
                className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  bill.status === "Paid"
                    ? "bg-green-100 text-green-700"
                    : bill.status === "Partially Paid"
                    ? "bg-yellow-100 text-yellow-700"
                    : bill.status === "Cancelled"
                    ? "bg-red-100 text-red-700"
                    : "bg-gray-100 text-gray-700"
                }`}
              >
                {bill.status}
              </span>
            </div>

            <div className="text-gray-700 mb-3 space-y-1">
              <p className="flex items-center gap-1">
                <Calendar size={14} /> <span className="font-medium">{bill.bill_date}</span>
              </p>
              <p className="flex items-center gap-1">
                <Building2 size={14} /> Supplier: <span className="font-medium">{bill.supplier_name}</span>
              </p>
              {bill.warehouse_name && (
                <p className="flex items-center gap-1">
                  <Warehouse size={14} /> Warehouse: <span className="font-medium">{bill.warehouse_name}</span>
                </p>
              )}
              {bill.notes && (
                <p className="flex items-center gap-1">
                  <StickyNote size={14} /> Notes: <span className="italic">{bill.notes}</span>
                </p>
              )}
            </div>

            <div className="overflow-x-auto mb-3">
              <table className="w-full text-left border-collapse border border-gray-200 rounded-lg">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border p-2">Item</th>
                    <th className="border p-2">Qty</th>
                    <th className="border p-2">Unit Price</th>
                    <th className="border p-2">Discount %</th>
                    <th className="border p-2">Tax %</th>
                    <th className="border p-2">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {bill.items.map((i) => (
                    <tr key={i.id} className="hover:bg-gray-50">
                      <td className="border p-2 font-medium">{i.item_name}</td>
                      <td className="border p-2">{i.quantity}</td>
                      <td className="border p-2">{Number(i.unit_price).toFixed(2)}</td>
                      <td className="border p-2">{Number(i.discount).toFixed(2)}</td>
                      <td className="border p-2">{Number(i.tax_rate).toFixed(2)}</td>
                      <td className="border p-2 font-semibold">
                        {Number(i.total_price).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between items-center mt-4 border-t pt-3">
              <div className="text-lg font-bold text-purple-700">
                Grand Total: {Number(bill.grand_total).toFixed(2)}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEditClick(bill)}
                  className="flex items-center gap-1 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
                >
                  <Pencil size={14} /> Edit
                </button>
                <button onClick={() => handleDelete(bill.id)} className="flex items-center gap-1 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition">
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PurchaseBills;
