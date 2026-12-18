
import { useState } from "react";
import {
  Plus, Search, Pencil, Trash2, X,
  IndianRupee, ShoppingCart
} from "lucide-react";
import { useBusinessData } from "../context/BusinessDataContext";

export default function Sales() {
  const { sales, setSales } = useBusinessData();

  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);

  const emptyForm = {
    customer: "",
    product: "",
    quantity: "",
    unit: "KG",
    amount: "",
    date: new Date().toISOString().slice(0, 10),
  };

  const [form, setForm] = useState(emptyForm);

  const totalAmount = sales.reduce(
    (sum, item) => sum + Number(item.amount || 0), 0
  );

  const totalQuantity = sales.reduce(
    (sum, item) => sum + Number(item.quantity || 0), 0
  );

  const filteredSales = sales.filter(item =>
    `${item.customer} ${item.product}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const openAdd = () => {
    setEditId(null);
    setForm({ ...emptyForm, date: new Date().toISOString().slice(0, 10) });
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditId(item.id);
    setForm({
      customer: item.customer,
      product: item.product,
      quantity: String(item.quantity),
      unit: item.unit || "KG",
      amount: String(item.amount),
      date: item.date,
    });
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const record = {
      id: editId || Date.now(),
      customer: form.customer.trim(),
      product: form.product.trim(),
      quantity: Number(form.quantity),
      unit: form.unit,
      amount: Number(form.amount),
      date: form.date,
    };

    if (editId) {
      setSales(prev =>
        prev.map(item => item.id === editId ? record : item)
      );
    } else {
      setSales(prev => [record, ...prev]);
    }

    setShowModal(false);
    setEditId(null);
    setForm(emptyForm);
  };

  const deleteSale = (id) => {
    if (window.confirm("Are you sure you want to delete this sale?")) {
      setSales(prev => prev.filter(item => item.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-800">Sales Management</h1>
          <p className="text-sm text-stone-500 mt-1">
            Manage customer sales records
          </p>
        </div>
        <button
          onClick={openAdd}
          className="bg-[#7f1d1d] hover:bg-[#991b1b] text-white px-5 py-3 rounded-xl flex items-center justify-center gap-2"
        >
          <Plus size={18} /> Add Sale
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white border border-stone-100 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-stone-500">Total Sales Amount</p>
            <IndianRupee className="text-orange-600" />
          </div>
          <h2 className="text-2xl font-bold mt-3">
            ₹{totalAmount.toLocaleString("en-IN")}
          </h2>
        </div>

        <div className="bg-white border border-stone-100 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-stone-500">Total Quantity Sold</p>
            <ShoppingCart className="text-orange-600" />
          </div>
          <h2 className="text-2xl font-bold mt-3">{totalQuantity} KG</h2>
        </div>
      </div>

      <div className="bg-white border border-stone-100 rounded-2xl p-5">
        <div className="relative mb-5">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
            size={18}
          />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search customer or product..."
            className="w-full border border-stone-200 rounded-xl py-3 pl-10 pr-4 outline-none focus:border-red-800"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-stone-50 text-stone-500">
              <tr>
                <th className="p-3">Customer</th>
                <th className="p-3">Product</th>
                <th className="p-3">Quantity</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Date</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSales.map(item => (
                <tr key={item.id} className="border-b border-stone-100">
                  <td className="p-3 font-medium">{item.customer}</td>
                  <td className="p-3">{item.product}</td>
                  <td className="p-3">{item.quantity} {item.unit || "KG"}</td>
                  <td className="p-3 font-semibold">
                    ₹{Number(item.amount).toLocaleString("en-IN")}
                  </td>
                  <td className="p-3">{item.date}</td>
                  <td className="p-3">
                    <div className="flex gap-3">
                      <button
                        onClick={() => openEdit(item)}
                        className="text-blue-600"
                        aria-label="Edit sale"
                      >
                        <Pencil size={17} />
                      </button>
                      <button
                        onClick={() => deleteSale(item.id)}
                        className="text-red-600"
                        aria-label="Delete sale"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredSales.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-6 text-center text-stone-500">
                    No sales records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-xl font-bold">
                {editId ? "Edit Sale" : "Add New Sale"}
              </h2>
              <button onClick={() => setShowModal(false)} aria-label="Close form">
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium">Customer Name</label>
                <input
                  required
                  value={form.customer}
                  onChange={e => setForm({ ...form, customer: e.target.value })}
                  className="w-full border rounded-xl p-3 mt-1"
                  placeholder="Enter customer name"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Product Name</label>
                <input
                  required
                  value={form.product}
                  onChange={e => setForm({ ...form, product: e.target.value })}
                  className="w-full border rounded-xl p-3 mt-1"
                  placeholder="Enter product name"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium">Quantity</label>
                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.quantity}
                    onChange={e => setForm({ ...form, quantity: e.target.value })}
                    className="w-full border rounded-xl p-3 mt-1"
                    placeholder="Quantity"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Unit</label>
                  <select
                    value={form.unit}
                    onChange={e => setForm({ ...form, unit: e.target.value })}
                    className="w-full border rounded-xl p-3 mt-1"
                  >
                    <option value="KG">KG</option>
                    <option value="Packet">Packet</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Total Amount (₹)</label>
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.amount}
                  onChange={e => setForm({ ...form, amount: e.target.value })}
                  className="w-full border rounded-xl p-3 mt-1"
                  placeholder="Enter amount"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Sale Date</label>
                <input
                  required
                  type="date"
                  value={form.date}
                  onChange={e => setForm({ ...form, date: e.target.value })}
                  className="w-full border rounded-xl p-3 mt-1"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#7f1d1d] text-white py-3 rounded-xl font-semibold"
              >
                {editId ? "Update Sale" : "Save Sale"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
