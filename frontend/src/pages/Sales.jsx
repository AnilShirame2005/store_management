
import { useState } from "react";
import {
  Plus, Search, Pencil, Trash2, X,
  IndianRupee, ShoppingCart
} from "lucide-react";
import { useBusinessData } from "../context/BusinessDataContext";

export default function Sales() {
  const {
    stock = [],
    sales = [],
    addSale,
    updateSale,
    deleteSale,
    showToast,
  } = useBusinessData();

  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    customer: "",
    mobile: "",
    stockId: "",
    quantity: "",
    amount: "",
    paidAmount: "",
    date: new Date().toISOString().slice(0, 10),
  };

  const [form, setForm] = useState(emptyForm);

  const selectedStock = stock.find(
    item => Number(item.id) === Number(form.stockId)
  );

  const oldSale = sales.find(item => Number(item.id) === Number(editId));

  const availableQuantity = selectedStock
    ? Number(selectedStock.quantity || 0) +
      (oldSale && Number(oldSale.stockId) === Number(selectedStock.id)
        ? Number(oldSale.quantity || 0)
        : 0)
    : 0;

  const totalAmount = sales.reduce(
    (sum, item) => sum + Number(item.amount || 0), 0
  );

  const totalQuantity = sales.reduce(
    (sum, item) => sum + Number(item.quantity || 0), 0
  );

  const totalOutstanding = sales.reduce(
    (sum, item) => sum + Math.max(
      0,
      Number(item.balance ?? (
        Number(item.amount || 0) -
        Number(item.paidAmount ?? item.amount ?? 0)
      ))
    ), 0
  );

  const filteredSales = sales.filter(item =>
    `${item.customer || ""} ${item.product || ""} ${item.mobile || ""}`
      .toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => {
    setEditId(null);
    setForm({
      ...emptyForm,
      date: new Date().toISOString().slice(0, 10),
    });
    setShowModal(true);
  };

  const openEdit = item => {
    setEditId(item.id);
    setForm({
      customer: item.customer || "",
      mobile: item.mobile || "",
      stockId: String(item.stockId || ""),
      quantity: String(item.quantity || ""),
      amount: String(item.amount || ""),
      paidAmount: String(item.paidAmount ?? item.amount ?? ""),
      date: item.date || new Date().toISOString().slice(0, 10),
    });
    setShowModal(true);
  };

  const handleSubmit = async e => {
    e.preventDefault();

    if (saving) return;

    const quantity = Number(form.quantity);
    const amount = Number(form.amount);
    const paidAmount = Number(form.paidAmount || 0);

    if (!form.customer.trim() || !form.stockId || !selectedStock) {
      showToast("Please enter customer name and select a stock product.", "error");
      return;
    }

    if (
      !Number.isFinite(quantity) ||
      !Number.isFinite(amount) ||
      !Number.isFinite(paidAmount) ||
      quantity <= 0 ||
      amount <= 0 ||
      paidAmount < 0
    ) {
      showToast("Please enter valid quantity and amounts.", "error");
      return;
    }

    if (quantity > availableQuantity) {
      showToast(`Available stock is only ${availableQuantity} KG.`, "error");
      return;
    }

    if (paidAmount > amount) {
      showToast("Paid amount cannot be greater than total amount.", "error");
      return;
    }

    if (!form.date) {
      showToast("Please select sale date.", "error");
      return;
    }

    const balance = amount - paidAmount;

    const record = {
      stockId: Number(form.stockId),
      customer: form.customer.trim(),
      mobile: form.mobile.trim(),
      product: selectedStock.name,
      quantity,
      unit: "KG",
      amount,
      paidAmount,
      balance,
      paymentStatus: balance === 0
        ? "Paid"
        : paidAmount === 0 ? "Credit" : "Partial",
      date: form.date,
      payments: oldSale?.payments || [],
    };

    try {
      setSaving(true);

      if (editId) {
        await updateSale(editId, record);
        showToast("Sale updated successfully.");
      } else {
        await addSale(record);
        showToast("Sale saved successfully.");
      }

      setShowModal(false);
      setEditId(null);
      setForm(emptyForm);
    } catch (error) {
      showToast(
        error.response?.data?.message || "Unable to save sale.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSale = async id => {
    if (!window.confirm(
      "Are you sure you want to delete this sale? Stock will be restored."
    )) return;

    try {
      await deleteSale(id);
      showToast("Sale deleted and stock restored.");
    } catch (error) {
      showToast(
        error.response?.data?.message || "Unable to delete sale.",
        "error"
      );
    }
  };

  const getBalance = item => Math.max(
    0,
    Number(item.balance ?? (
      Number(item.amount || 0) -
      Number(item.paidAmount ?? item.amount ?? 0)
    ))
  );

  const getStatus = item => {
    const balance = getBalance(item);
    const paid = Number(item.paidAmount ?? item.amount ?? 0);

    if (balance === 0) return "Paid";
    if (paid === 0) return "Credit";
    return "Partial";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-800">Sales Management</h1>
          <p className="text-sm text-stone-500 mt-1">
            Sell available stock and manage customer credit records
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="bg-[#7f1d1d] hover:bg-[#991b1b] text-white px-5 py-3 rounded-xl flex items-center justify-center gap-2"
        >
          <Plus size={18} /> Add Sale
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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

        <div className="bg-white border border-stone-100 rounded-2xl p-5">
          <p className="text-sm text-stone-500">Outstanding Balance</p>
          <h2 className="text-2xl font-bold mt-3 text-red-700">
            ₹{totalOutstanding.toLocaleString("en-IN")}
          </h2>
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
                <th className="p-3">Total</th>
                <th className="p-3">Paid</th>
                <th className="p-3">Balance</th>
                <th className="p-3">Status</th>
                <th className="p-3">Date</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredSales.map(item => {
                const balance = getBalance(item);
                const status = getStatus(item);

                return (
                  <tr key={item.id} className="border-b border-stone-100">
                    <td className="p-3 font-medium">
                      {item.customer}
                      {item.mobile && (
                        <div className="text-xs text-stone-500">{item.mobile}</div>
                      )}
                    </td>
                    <td className="p-3">{item.product}</td>
                    <td className="p-3">{item.quantity} KG</td>
                    <td className="p-3">
                      ₹{Number(item.amount).toLocaleString("en-IN")}
                    </td>
                    <td className="p-3">
                      ₹{Number(item.paidAmount ?? item.amount ?? 0).toLocaleString("en-IN")}
                    </td>
                    <td className="p-3 font-semibold text-red-700">
                      ₹{balance.toLocaleString("en-IN")}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
                        status === "Paid"
                          ? "bg-green-100 text-green-700"
                          : status === "Partial"
                            ? "bg-orange-100 text-orange-700"
                            : "bg-red-100 text-red-700"
                      }`}>
                        {status}
                      </span>
                    </td>
                    <td className="p-3">{item.date}</td>
                    <td className="p-3">
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="text-blue-600"
                          aria-label="Edit sale"
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSale(item.id)}
                          className="text-red-600"
                          aria-label="Delete sale"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredSales.length === 0 && (
                <tr>
                  <td colSpan="9" className="p-6 text-center text-stone-500">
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
              <button
                type="button"
                onClick={() => setShowModal(false)}
                disabled={saving}
                aria-label="Close form"
              >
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
                <label className="text-sm font-medium">Mobile Number</label>
                <input
                  type="tel"
                  value={form.mobile}
                  onChange={e => setForm({ ...form, mobile: e.target.value })}
                  className="w-full border rounded-xl p-3 mt-1"
                  placeholder="Enter mobile number"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Select Product from Stock</label>
                <select
                  required
                  value={form.stockId}
                  onChange={e => setForm({
                    ...form,
                    stockId: e.target.value,
                    quantity: "",
                  })}
                  className="w-full border rounded-xl p-3 mt-1"
                >
                  <option value="">Select available product</option>
                  {stock.filter(item =>
                    Number(item.quantity || 0) > 0 ||
                    (editId && Number(item.id) === Number(form.stockId))
                  ).map(item => (
                    <option key={item.id} value={item.id}>
                      {item.name} — {item.quantity} KG available
                    </option>
                  ))}
                </select>

                {selectedStock && (
                  <p className="text-sm text-green-700 mt-1">
                    Available: {availableQuantity} KG
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium">Quantity (KG)</label>
                <input
                  required
                  type="number"
                  min="0.01"
                  max={availableQuantity || undefined}
                  step="0.01"
                  value={form.quantity}
                  onChange={e => setForm({ ...form, quantity: e.target.value })}
                  className="w-full border rounded-xl p-3 mt-1"
                  placeholder="Enter quantity in KG"
                />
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
                  placeholder="Enter total amount"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Amount Received (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  max={form.amount || undefined}
                  value={form.paidAmount}
                  onChange={e => setForm({ ...form, paidAmount: e.target.value })}
                  className="w-full border rounded-xl p-3 mt-1"
                  placeholder="Enter 0 if no payment received"
                />
                <p className="text-xs text-stone-500 mt-1">
                  Enter 0 for a full Credit Sale.
                </p>
              </div>

              <div className="bg-stone-50 rounded-xl p-3">
                <p className="text-sm text-stone-600">Remaining Balance</p>
                <p className="text-xl font-bold text-red-700">
                  ₹{Math.max(
                    0,
                    Number(form.amount || 0) - Number(form.paidAmount || 0)
                  ).toLocaleString("en-IN")}
                </p>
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
                disabled={saving}
                className="w-full bg-[#7f1d1d] hover:bg-[#991b1b] disabled:opacity-60 text-white py-3 rounded-xl font-semibold"
              >
                {saving
                  ? "Saving..."
                  : editId ? "Update Sale" : "Save Sale"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
