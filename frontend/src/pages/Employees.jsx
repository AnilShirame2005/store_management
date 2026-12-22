
import { useState } from "react";
import {
  Plus, Search, Users, Pencil, Trash2, X
} from "lucide-react";
import { useBusinessData } from "../context/BusinessDataContext";

const emptyForm = {
  name: "",
  mobile: "",
  role: "",
  salary: "",
  joiningDate: new Date().toISOString().slice(0, 10),
};

export default function Employees() {
  const {
    employees,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    showToast,
  } = useBusinessData();

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const filteredEmployees = employees.filter(employee =>
    `${employee.name} ${employee.mobile} ${employee.role}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const openAdd = () => {
    setEditId(null);
    setForm({
      ...emptyForm,
      joiningDate: new Date().toISOString().slice(0, 10),
    });
    setShowForm(true);
  };

  const openEdit = (employee) => {
    setEditId(employee.id);
    setForm({
      name: employee.name || "",
      mobile: employee.mobile || "",
      role: employee.role || "",
      salary: String(employee.salary || ""),
      joiningDate: employee.joiningDate || "",
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    const record = {
      name: form.name.trim(),
      mobile: form.mobile.trim(),
      role: form.role.trim(),
      salary: Number(form.salary || 0),
      joiningDate: form.joiningDate,
    };

    try {
      setSaving(true);

      if (editId) {
        await updateEmployee(editId, record);
        showToast("Employee updated successfully.");
      } else {
        await addEmployee(record);
        showToast("Employee added successfully.");
      }

      setShowForm(false);
      setEditId(null);
      setForm(emptyForm);
    } catch (error) {
      showToast(
        error.response?.data?.message || "Unable to save employee.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this employee?")) {
      return;
    }

    try {
      await deleteEmployee(id);
      showToast("Employee deleted successfully.");
    } catch (error) {
      showToast(
        error.response?.data?.message || "Unable to delete employee.",
        "error"
      );
    }
  };

  const totalSalary = employees.reduce(
    (sum, employee) => sum + Number(employee.salary || 0),
    0
  );

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-800">
            Employees Management
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Manage employee details and records.
          </p>
        </div>

        <button
          onClick={openAdd}
          className="bg-[#8B3035] hover:bg-[#702329] text-white px-5 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-medium"
        >
          <Plus size={18} />
          Add Employee
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm">
          <div className="flex justify-between items-center">
            <p className="text-sm text-stone-500">Total Employees</p>
            <Users className="text-orange-600" size={22} />
          </div>
          <h2 className="text-2xl font-bold mt-3">{employees.length}</h2>
        </div>

        <div className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm">
          <div className="flex justify-between items-center">
            <p className="text-sm text-stone-500">Monthly Salary Total</p>
            <Users className="text-green-600" size={22} />
          </div>
          <h2 className="text-2xl font-bold mt-3">
            ₹{totalSalary.toLocaleString("en-IN")}
          </h2>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-stone-800">Employee List</h3>
            <p className="text-xs text-stone-400 mt-1">
              Employee contact and job details.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2">
            <Search size={17} className="text-stone-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search employees..."
              className="bg-transparent outline-none text-sm w-full sm:w-48"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left">
            <thead className="bg-stone-50 text-xs text-stone-500">
              <tr>
                <th className="px-5 py-4 font-medium">Employee Name</th>
                <th className="px-5 py-4 font-medium">Mobile</th>
                <th className="px-5 py-4 font-medium">Role</th>
                <th className="px-5 py-4 font-medium">Monthly Salary</th>
                <th className="px-5 py-4 font-medium">Joining Date</th>
                <th className="px-5 py-4 font-medium">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredEmployees.map(employee => (
                <tr key={employee.id} className="border-t border-stone-100 text-sm">
                  <td className="px-5 py-4 font-medium">{employee.name}</td>
                  <td className="px-5 py-4">{employee.mobile || "-"}</td>
                  <td className="px-5 py-4">{employee.role || "-"}</td>
                  <td className="px-5 py-4">
                    ₹{Number(employee.salary || 0).toLocaleString("en-IN")}
                  </td>
                  <td className="px-5 py-4">{employee.joiningDate || "-"}</td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEdit(employee)}
                        className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                        aria-label="Edit employee"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(employee.id)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                        aria-label="Delete employee"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredEmployees.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-stone-400">
                    No employees found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-5 sm:p-6 my-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold">
                {editId ? "Edit Employee" : "Add New Employee"}
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="p-2 rounded-lg hover:bg-stone-100"
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Full Name</label>
                <input
                  required
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter employee name"
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:border-[#8B3035]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Mobile Number</label>
                <input
                  type="tel"
                  value={form.mobile}
                  onChange={e => setForm({ ...form, mobile: e.target.value })}
                  placeholder="Enter mobile number"
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:border-[#8B3035]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Job Role</label>
                <input
                  value={form.role}
                  onChange={e => setForm({ ...form, role: e.target.value })}
                  placeholder="e.g. Packing Worker"
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:border-[#8B3035]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Monthly Salary (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.salary}
                  onChange={e => setForm({ ...form, salary: e.target.value })}
                  placeholder="Enter monthly salary"
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:border-[#8B3035]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Joining Date</label>
                <input
                  type="date"
                  value={form.joiningDate}
                  onChange={e => setForm({ ...form, joiningDate: e.target.value })}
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
                  disabled={saving}
                  className="flex-1 bg-[#8B3035] hover:bg-[#702329] disabled:opacity-60 text-white rounded-xl py-3 text-sm font-medium"
                >
                  {saving
                    ? "Saving..."
                    : editId
                    ? "Update Employee"
                    : "Save Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
