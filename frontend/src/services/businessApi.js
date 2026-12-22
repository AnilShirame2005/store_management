
import axios from "axios";

const STORAGE_KEY = "lonkar_masale_business_data_v1";
const TOKEN_KEY = "lonkar_owner_token";

// Axios API Client
const configuredApiUrl = (import.meta.env.VITE_API_URL || "")
  .trim()
  .replace(/\/+$/, "");

const apiBaseUrl = configuredApiUrl
  ? `${configuredApiUrl.replace(/\/api$/, "")}/api`
  : "/api";

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Authentication and Owner Protection
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  const method = (config.method || "get").toLowerCase();

  const isWriteOperation = [
    "post",
    "put",
    "patch",
    "delete",
  ].includes(method);

  // Require Owner Login for Add, Edit and Delete
  const isLoginRequest = (config.url || "").includes("/auth/login");

// Require Owner Login for other write operations
if (isWriteOperation && !token && !isLoginRequest) {
  window.dispatchEvent(new Event("lonkar:auth-required"));

  return Promise.reject(
    new Error("Owner login required. Please login and try again.")
  );
}

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Handle expired or invalid Owner session
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.dispatchEvent(new Event("lonkar:auth-required"));
    }

    return Promise.reject(error);
  }
);

// Standard response handler
function getResponseData(response) {
  return response.data?.data ?? response.data;
}

// ==============================
// STOCK API
// ==============================

export async function fetchStock(params = {}) {
  return getResponseData(await apiClient.get("/stock", { params }));
}

export async function createStockAPI(payload) {
  return getResponseData(await apiClient.post("/stock", payload));
}

export async function updateStockAPI(id, payload) {
  return getResponseData(await apiClient.put(`/stock/${id}`, payload));
}

export async function deleteStockAPI(id) {
  return getResponseData(await apiClient.delete(`/stock/${id}`));
}

// ==============================
// PURCHASES API
// ==============================

export async function fetchPurchases(params = {}) {
  return getResponseData(await apiClient.get("/purchases", { params }));
}

export async function createPurchaseAPI(payload) {
  return getResponseData(await apiClient.post("/purchases", payload));
}

export async function updatePurchaseAPI(id, payload) {
  return getResponseData(await apiClient.put(`/purchases/${id}`, payload));
}

export async function deletePurchaseAPI(id) {
  return getResponseData(await apiClient.delete(`/purchases/${id}`));
}

// ==============================
// SALES API
// ==============================

export async function fetchSales(params = {}) {
  return getResponseData(await apiClient.get("/sales", { params }));
}

export async function createSaleAPI(payload) {
  return getResponseData(await apiClient.post("/sales", payload));
}

export async function updateSaleAPI(id, payload) {
  return getResponseData(await apiClient.put(`/sales/${id}`, payload));
}

export async function deleteSaleAPI(id) {
  return getResponseData(await apiClient.delete(`/sales/${id}`));
}

// ==============================
// WASTAGES API
// ==============================

export async function fetchWastages(params = {}) {
  return getResponseData(await apiClient.get("/wastages", { params }));
}

export async function createWastageAPI(payload) {
  return getResponseData(await apiClient.post("/wastages", payload));
}

export async function updateWastageAPI(id, payload) {
  return getResponseData(await apiClient.put(`/wastages/${id}`, payload));
}

export async function deleteWastageAPI(id) {
  return getResponseData(await apiClient.delete(`/wastages/${id}`));
}

// ==============================
// EMPLOYEES API
// ==============================

export async function fetchEmployees(params = {}) {
  return getResponseData(await apiClient.get("/employees", { params }));
}

export async function createEmployeeAPI(payload) {
  return getResponseData(await apiClient.post("/employees", payload));
}

export async function updateEmployeeAPI(id, payload) {
  return getResponseData(await apiClient.put(`/employees/${id}`, payload));
}

export async function deleteEmployeeAPI(id) {
  return getResponseData(await apiClient.delete(`/employees/${id}`));
}

// ==============================
// EXPENSES API
// ==============================

export async function fetchExpenses(params = {}) {
  return getResponseData(await apiClient.get("/expenses", { params }));
}

export async function createExpenseAPI(payload) {
  return getResponseData(await apiClient.post("/expenses", payload));
}

export async function updateExpenseAPI(id, payload) {
  return getResponseData(await apiClient.put(`/expenses/${id}`, payload));
}

export async function deleteExpenseAPI(id) {
  return getResponseData(await apiClient.delete(`/expenses/${id}`));
}

// ==============================
// DEFAULT BUSINESS DATA
// ==============================

export function getDefaultBusinessData() {
  return {
    stock: [
      { id: 1, name: "Red Chilli Powder", quantity: 120, minStock: 30 },
      { id: 2, name: "Turmeric Powder", quantity: 85, minStock: 20 },
      { id: 3, name: "Coriander Powder", quantity: 65, minStock: 20 },
      { id: 4, name: "Garam Masala", quantity: 45, minStock: 15 },
      { id: 5, name: "Cumin Powder", quantity: 12, minStock: 15 },
    ],
    purchases: [],
    sales: [],
    employees: [],
    expenses: [],
    wastages: [],
  };
}

// ==============================
// LOCAL STORAGE
// ==============================

export function loadBusinessData() {
  const defaults = getDefaultBusinessData();

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) return defaults;

    const parsed = JSON.parse(raw);

    if (!parsed || typeof parsed !== "object") {
      return defaults;
    }

    return {
      stock: Array.isArray(parsed.stock) ? parsed.stock : defaults.stock,

      purchases: Array.isArray(parsed.purchases)
        ? parsed.purchases
        : defaults.purchases,

      sales: Array.isArray(parsed.sales)
        ? parsed.sales
        : defaults.sales,

      employees: Array.isArray(parsed.employees)
        ? parsed.employees
        : defaults.employees,

      expenses: Array.isArray(parsed.expenses)
        ? parsed.expenses
        : defaults.expenses,

      wastages: Array.isArray(parsed.wastages)
        ? parsed.wastages
        : defaults.wastages,
    };
  } catch {
    return defaults;
  }
}

export function saveBusinessData(data) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage errors
  }
}
