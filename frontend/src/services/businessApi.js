import axios from "axios";

const STORAGE_KEY = "lonkar_masale_business_data_v1";

/**
 * Pre-configured Axios client for future backend API integration.
 * Set VITE_API_URL in .env when connecting a backend server.
 */
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

export function getDefaultBusinessData() {
  return {
    stock: [
      { id: 1, name: "Red Chilli Powder", quantity: 120, minStock: 30 },
      { id: 2, name: "Turmeric Powder", quantity: 85, minStock: 20 },
      { id: 3, name: "Coriander Powder", quantity: 65, minStock: 20 },
      { id: 4, name: "Garam Masala", quantity: 45, minStock: 15 },
      { id: 5, name: "Cumin Powder", quantity: 12, minStock: 15 },
    ],
    purchases: [
      {
        id: 1,
        supplier: "Ganesh Suppliers",
        material: "Red Chilli Powder",
        quantity: 50,
        amount: 12500,
        date: "2026-12-15",
      },
      {
        id: 2,
        supplier: "Shree Traders",
        material: "Turmeric Powder",
        quantity: 30,
        amount: 8000,
        date: "2026-12-14",
      },
      {
        id: 3,
        supplier: "Sai Enterprises",
        material: "Coriander Powder",
        quantity: 40,
        amount: 6500,
        date: "2026-12-12",
      },
    ],
    sales: [
      {
        id: 1,
        customer: "Sharma Stores",
        product: "Red Chilli Powder",
        quantity: 10,
        amount: 3500,
        date: "2026-12-16",
      },
      {
        id: 2,
        customer: "Om Super Market",
        product: "Turmeric Powder",
        quantity: 8,
        amount: 2400,
        date: "2026-12-15",
      },
      {
        id: 3,
        customer: "Sai General Stores",
        product: "Garam Masala",
        quantity: 5,
        amount: 2750,
        date: "2026-12-14",
      },
    ],
    employees: [
      {
        id: 1,
        name: "Rahul Patil",
        mobile: "9876543210",
        role: "Packing Worker",
        salary: 12000,
        joiningDate: "2026-01-10",
      },
      {
        id: 2,
        name: "Suresh Jadhav",
        mobile: "9876543211",
        role: "Store Assistant",
        salary: 14000,
        joiningDate: "2026-02-15",
      },
      {
        id: 3,
        name: "Amit Shinde",
        mobile: "9876543212",
        role: "Machine Operator",
        salary: 15000,
        joiningDate: "2026-03-05",
      },
    ],
    expenses: [
      {
        id: 1,
        category: "Electricity",
        description: "Factory monthly power bill",
        amount: 2400,
        date: "2026-12-14",
      },
      {
        id: 2,
        category: "Packaging",
        description: "Printed masala pouches and boxes",
        amount: 1800,
        date: "2026-12-11",
      },
    ],
  };
}

export function loadBusinessData() {
  const defaults = getDefaultBusinessData();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return defaults;

    return {
      stock: Array.isArray(parsed.stock) ? parsed.stock : defaults.stock,
      purchases: Array.isArray(parsed.purchases)
        ? parsed.purchases
        : defaults.purchases,
      sales: Array.isArray(parsed.sales) ? parsed.sales : defaults.sales,
      employees: Array.isArray(parsed.employees)
        ? parsed.employees
        : defaults.employees,
      expenses: Array.isArray(parsed.expenses)
        ? parsed.expenses
        : defaults.expenses,
    };
  } catch {
    return defaults;
  }
}

export function saveBusinessData(data) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private mode failures gracefully
  }
}
