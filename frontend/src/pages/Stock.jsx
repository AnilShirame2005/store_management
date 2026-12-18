
import { useState } from "react";
import {
  Plus, Search, Package, AlertTriangle,
  Pencil, Trash2, X
} from "lucide-react";
import { useBusinessData } from "../context/BusinessDataContext";

export default function Stock() {
  const { stock, setStock } = useBusinessData();

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    quantity: "",
    minStock: "",
  });

  const totalStock = stock.reduce(
    (total, item) => total + Number(item.quantity), 0
  );

  const lowStock = stock.filter(
    item => Number(item.quantity) <= Number(item.minStock)
  ).length;

  const filteredStock = stock.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  const openAddForm = () => {
    setEditId(null);
    setForm({ name: "", quantity: "", minStock: "" });
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditId(item.id);
    setForm({
      name: item.name,
      quantity: String(item.quantity),
      minStock: String(item.minStock),
    });
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      form.quantity === "" ||
      form.minStock === ""
    ) {
      return;
    }

    const updatedItem = {
      id: editId || Date.now(),
      name: form.name.trim(),
      quantity: Number(form.quantity),
      minStock: Number(form.minStock),
    };

    if (editId) {
      setStock(prev =>
        prev.map(item => item.id === editId ? updatedItem : item)
      );
    } else {
      setStock(prev => [...prev, updatedItem]);
    }

    setShowForm(false);
    setForm({ name: "", quantity: "", minStock: "" });
    setEditId(null);
  };

  const deleteStock = (id) => {
    if (window.confirm("Are you sure you want to delete this stock item?")) {
      setStock(prev => prev.filter(item => item.id !== id));
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-800">
            Stock Management
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Manage your masala and raw material stock.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="bg-[#8B3035] hover:bg-[#702329] text-white px-5 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-medium"
        >
          <Plus size={18} />
          Add Stock
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">

        <div className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm">
          <div className="flex justify-between items-center">
            <p className="text-sm text-stone-500">Total Items</p>
            <Package className="text-orange-600" size={22} />
          </div>
          <h2 className="text-2xl font-bold mt-3">{stock.length}</h2>
        </div>

        <div className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm">
          <div className="flex justify-between items-center">
            <p className="text-sm text-stone-500">Total Stock</p>
            <Package className="text-green-600" size={22} />
          </div>
          <h2 className="text-2xl font-bold mt-3">
            {totalStock.toLocaleString("en-IN")} KG
          </h2>
        </div>

        <div className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm">
          <div className="flex justify-between items-center">
            <p className="text-sm text-stone-500">Low Stock Items</p>
            <AlertTriangle className="text-red-500" size={22} />
          </div>
          <h2 className="text-2xl font-bold mt-3">{lowStock}</h2>
        </div>

      </div>

      <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">

        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-stone-800">Stock List</h3>
            <p className="text-xs text-stone-400 mt-1">
              View and manage available stock.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2">
            <Search size={17} className="text-stone-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search stock..."
              className="bg-transparent outline-none text-sm w-full sm:w-48"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left">
            <thead className="bg-stone-50 text-xs text-stone-500">
              <tr>
                <th className="px-5 py-4 font-medium">Material Name</th>
                <th className="px-5 py-4 font-medium">Quantity</th>
                <th className="px-5 py-4 font-medium">Minimum Stock</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredStock.map(item => {
                const isLow =
                  Number(item.quantity) <= Number(item.minStock);

                return (
                  <tr key={item.id} className="border-t border-stone-100 text-sm">
                    <td className="px-5 py-4 font-medium">{item.name}</td>
                    <td className="px-5 py-4">{item.quantity} KG</td>
                    <td className="px-5 py-4 text-stone-500">
                      {item.minStock} KG
                    </td>
                    <td className="px-5 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs ${
                        isLow
                          ? "bg-red-50 text-red-600"
                          : "bg-green-50 text-green-600"
                      }`}>
                        {isLow ? "Low Stock" : "In Stock"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditForm(item)}
                          className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                          aria-label="Edit stock"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => deleteStock(item.id)}
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                          aria-label="Delete stock"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredStock.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center py-10 text-stone-400">
                    No stock items found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-3">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-5 sm:p-6">

            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold">
                {editId ? "Edit Stock" : "Add New Stock"}
              </h2>

              <button
                onClick={() => setShowForm(false)}
                className="p-2 rounded-lg hover:bg-stone-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              <div>
                <label className="block text-sm font-medium mb-2">
                  Material Name
                </label>
                <input
                  required
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter material name"
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:border-[#8B3035]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Available Quantity (KG)
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.quantity}
                  onChange={e => setForm({ ...form, quantity: e.target.value })}
                  placeholder="Enter quantity"
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:border-[#8B3035]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Minimum Stock Alert (KG)
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.minStock}
                  onChange={e => setForm({ ...form, minStock: e.target.value })}
                  placeholder="Enter minimum stock"
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:border-[#8B3035]"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 border border-stone-200 rounded-xl py-3 text-sm font-medium"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 bg-[#8B3035] hover:bg-[#702329] text-white rounded-xl py-3 text-sm font-medium"
                >
                  {editId ? "Update Stock" : "Save Stock"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
