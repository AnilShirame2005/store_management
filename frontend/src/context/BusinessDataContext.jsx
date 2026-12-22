
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  fetchStock,
  createStockAPI,
  updateStockAPI,
  deleteStockAPI,
  fetchPurchases,
  createPurchaseAPI,
  updatePurchaseAPI,
  deletePurchaseAPI,
  fetchSales,
  createSaleAPI,
  updateSaleAPI,
  deleteSaleAPI,
  fetchWastages,
  createWastageAPI,
  updateWastageAPI,
  deleteWastageAPI,
  fetchEmployees,
  createEmployeeAPI,
  updateEmployeeAPI,
  deleteEmployeeAPI,
  fetchExpenses,
  createExpenseAPI,
  updateExpenseAPI,
  deleteExpenseAPI,
} from "../services/businessApi";

import {
  calculateEmployeesSummary,
  calculateExpensesSummary,
  calculatePurchasesSummary,
  calculateSalesSummary,
  calculateStockSummary,
} from "../utils/businessCalculations";

const BusinessDataContext = createContext(null);

const emptyData = {
  stock: [],
  purchases: [],
  sales: [],
  wastages: [],
  employees: [],
  expenses: [],
};

function getList(response) {
  if (Array.isArray(response)) return response;

  if (Array.isArray(response?.items)) return response.items;
  if (Array.isArray(response?.rows)) return response.rows;
  if (Array.isArray(response?.data)) return response.data;

  return [];
}

function getRecord(response) {
  if (response?.item) return response.item;
  if (response?.record) return response.record;
  if (response?.data && !Array.isArray(response.data)) {
    return response.data;
  }

  return response;
}

export function BusinessDataProvider({ children }) {
  const [data, setData] = useState(emptyData);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);

  const showToast = useCallback((message, type = "success") => {
    setToast({ id: Date.now(), message, type });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;

    const timer = window.setTimeout(() => setToast(null), 3200);

    return () => window.clearTimeout(timer);
  }, [toast]);

  // Load records from backend. LocalStorage demo records are not uploaded.
  const refreshData = useCallback(async () => {
    const results = await Promise.all([
      fetchStock(),
      fetchPurchases(),
      fetchSales(),
      fetchWastages(),
      fetchEmployees(),
      fetchExpenses(),
    ]);

    setData({
      stock: getList(results[0]),
      purchases: getList(results[1]),
      sales: getList(results[2]),
      wastages: getList(results[3]),
      employees: getList(results[4]),
      expenses: getList(results[5]),
    });
  }, []);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        await refreshData();
      } catch (error) {
        console.error("Failed to load business data:", error);

        if (active) {
          showToast(
            error.response?.data?.message ||
              "Unable to load business data from server.",
            "error"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [refreshData, showToast]);

  // STOCK CRUD
  const addStockItem = useCallback(async (item) => {
    const response = await createStockAPI(item);
    const record = getRecord(response);

    await refreshData();
    return record;
  }, [refreshData]);

  const updateStockItem = useCallback(async (id, updated) => {
    const response = await updateStockAPI(id, updated);
    const record = getRecord(response);

    await refreshData();
    return record;
  }, [refreshData]);

  const deleteStockItem = useCallback(async (id) => {
    const response = await deleteStockAPI(id);

    await refreshData();
    return response;
  }, [refreshData]);

  // PURCHASES CRUD
  const addPurchase = useCallback(async (purchase) => {
    const response = await createPurchaseAPI(purchase);
    const record = getRecord(response);

    await refreshData();
    return record;
  }, [refreshData]);

  const updatePurchase = useCallback(async (id, updated) => {
    const response = await updatePurchaseAPI(id, updated);
    const record = getRecord(response);

    await refreshData();
    return record;
  }, [refreshData]);

  const deletePurchase = useCallback(async (id) => {
    const response = await deletePurchaseAPI(id);

    await refreshData();
    return response;
  }, [refreshData]);

  // SALES CRUD
  const addSale = useCallback(async (sale) => {
    const response = await createSaleAPI(sale);
    const record = getRecord(response);

    await refreshData();
    return record;
  }, [refreshData]);

  const updateSale = useCallback(async (id, updated) => {
    const response = await updateSaleAPI(id, updated);
    const record = getRecord(response);

    await refreshData();
    return record;
  }, [refreshData]);

  const deleteSale = useCallback(async (id) => {
    const response = await deleteSaleAPI(id);

    await refreshData();
    return response;
  }, [refreshData]);

  // WASTAGE CRUD
  const addWastage = useCallback(async (wastage) => {
    const response = await createWastageAPI(wastage);
    const record = getRecord(response);

    await refreshData();
    return record;
  }, [refreshData]);

  const updateWastage = useCallback(async (id, updated) => {
    const response = await updateWastageAPI(id, updated);
    const record = getRecord(response);

    await refreshData();
    return record;
  }, [refreshData]);

  const deleteWastage = useCallback(async (id) => {
    const response = await deleteWastageAPI(id);

    await refreshData();
    return response;
  }, [refreshData]);

  // EMPLOYEES CRUD
  const addEmployee = useCallback(async (employee) => {
    const response = await createEmployeeAPI(employee);
    const record = getRecord(response);

    await refreshData();
    return record;
  }, [refreshData]);

  const updateEmployee = useCallback(async (id, updated) => {
    const response = await updateEmployeeAPI(id, updated);
    const record = getRecord(response);

    await refreshData();
    return record;
  }, [refreshData]);

  const deleteEmployee = useCallback(async (id) => {
    const response = await deleteEmployeeAPI(id);

    await refreshData();
    return response;
  }, [refreshData]);

  // EXPENSES CRUD
  const addExpense = useCallback(async (expense) => {
    const response = await createExpenseAPI(expense);
    const record = getRecord(response);

    await refreshData();
    return record;
  }, [refreshData]);

  const updateExpense = useCallback(async (id, updated) => {
    const response = await updateExpenseAPI(id, updated);
    const record = getRecord(response);

    await refreshData();
    return record;
  }, [refreshData]);

  const deleteExpense = useCallback(async (id) => {
    const response = await deleteExpenseAPI(id);

    await refreshData();
    return response;
  }, [refreshData]);

  // LIVE SUMMARIES
  const summaries = useMemo(
    () => ({
      stock: calculateStockSummary(data.stock),
      purchases: calculatePurchasesSummary(data.purchases),
      sales: calculateSalesSummary(data.sales),
      employees: calculateEmployeesSummary(data.employees),
      expenses: calculateExpensesSummary(data.expenses),
    }),
    [data]
  );

  const value = useMemo(
    () => ({
      stock: data.stock,
      purchases: data.purchases,
      sales: data.sales,
      wastages: data.wastages,
      employees: data.employees,
      expenses: data.expenses,

      loading,
      refreshData,
      summaries,

      toast,
      showToast,
      dismissToast,

      addStockItem,
      updateStockItem,
      deleteStockItem,

      addPurchase,
      updatePurchase,
      deletePurchase,

      addSale,
      updateSale,
      deleteSale,

      addWastage,
      updateWastage,
      deleteWastage,

      addEmployee,
      updateEmployee,
      deleteEmployee,

      addExpense,
      updateExpense,
      deleteExpense,
    }),
    [
      data,
      loading,
      refreshData,
      summaries,
      toast,
      showToast,
      dismissToast,
      addStockItem,
      updateStockItem,
      deleteStockItem,
      addPurchase,
      updatePurchase,
      deletePurchase,
      addSale,
      updateSale,
      deleteSale,
      addWastage,
      updateWastage,
      deleteWastage,
      addEmployee,
      updateEmployee,
      deleteEmployee,
      addExpense,
      updateExpense,
      deleteExpense,
    ]
  );

  return (
    <BusinessDataContext.Provider value={value}>
      {children}
    </BusinessDataContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useBusinessData() {
  const context = useContext(BusinessDataContext);

  if (!context) {
    throw new Error(
      "useBusinessData must be used inside BusinessDataProvider"
    );
  }

  return context;
}
