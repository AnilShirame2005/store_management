
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

import {
  loadBusinessData,
  saveBusinessData,
} from "../services/businessApi";

import {
  calculateEmployeesSummary,
  calculateExpensesSummary,
  calculatePurchasesSummary,
  calculateSalesSummary,
  calculateStockSummary,
} from "../utils/businessCalculations";

const BusinessDataContext = createContext(null);

const EMPTY_DATA = {
  stock: [],
  purchases: [],
  sales: [],
  employees: [],
  expenses: [],
};

function generateId(items) {
  const maxId = items.reduce(
    (max, item) => Math.max(max, Number(item.id) || 0),
    0
  );

  return Math.max(Date.now(), maxId + 1);
}

export function BusinessDataProvider({ children }) {
  const [data, setData] = useState(() => {
    const loaded = loadBusinessData() || {};

    return {
      stock: Array.isArray(loaded.stock) ? loaded.stock : EMPTY_DATA.stock,
      purchases: Array.isArray(loaded.purchases)
        ? loaded.purchases
        : EMPTY_DATA.purchases,
      sales: Array.isArray(loaded.sales) ? loaded.sales : EMPTY_DATA.sales,
      employees: Array.isArray(loaded.employees)
        ? loaded.employees
        : EMPTY_DATA.employees,
      expenses: Array.isArray(loaded.expenses)
        ? loaded.expenses
        : EMPTY_DATA.expenses,
    };
  });

  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ id: Date.now(), message, type });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const addItem = useCallback((key, item) => {
    setData((prev) => ({
      ...prev,
      [key]: [
        { ...item, id: generateId(prev[key]) },
        ...prev[key],
      ],
    }));
  }, []);

  const updateItem = useCallback((key, id, updated) => {
    setData((prev) => ({
      ...prev,
      [key]: prev[key].map((item) =>
        item.id === id ? { ...updated, id } : item
      ),
    }));
  }, []);

  const deleteItem = useCallback((key, id) => {
    setData((prev) => ({
      ...prev,
      [key]: prev[key].filter((item) => item.id !== id),
    }));
  }, []);

  const addStockItem = useCallback(
    (item) => addItem("stock", item),
    [addItem]
  );
  const updateStockItem = useCallback(
    (id, item) => updateItem("stock", id, item),
    [updateItem]
  );
  const deleteStockItem = useCallback(
    (id) => deleteItem("stock", id),
    [deleteItem]
  );

  const addPurchase = useCallback(
    (item) => addItem("purchases", item),
    [addItem]
  );
  const updatePurchase = useCallback(
    (id, item) => updateItem("purchases", id, item),
    [updateItem]
  );
  const deletePurchase = useCallback(
    (id) => deleteItem("purchases", id),
    [deleteItem]
  );

  const addSale = useCallback(
    (item) => addItem("sales", item),
    [addItem]
  );
  const updateSale = useCallback(
    (id, item) => updateItem("sales", id, item),
    [updateItem]
  );
  const deleteSale = useCallback(
    (id) => deleteItem("sales", id),
    [deleteItem]
  );

  const addEmployee = useCallback(
    (item) => addItem("employees", item),
    [addItem]
  );
  const updateEmployee = useCallback(
    (id, item) => updateItem("employees", id, item),
    [updateItem]
  );
  const deleteEmployee = useCallback(
    (id) => deleteItem("employees", id),
    [deleteItem]
  );

  const addExpense = useCallback(
    (item) => addItem("expenses", item),
    [addItem]
  );
  const updateExpense = useCallback(
    (id, item) => updateItem("expenses", id, item),
    [updateItem]
  );
  const deleteExpense = useCallback(
    (id) => deleteItem("expenses", id),
    [deleteItem]
  );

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
      ...data,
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
      addEmployee,
      updateEmployee,
      deleteEmployee,
      addExpense,
      updateExpense,
      deleteExpense,
    }),
    [
      data,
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
      addEmployee,
      updateEmployee,
      deleteEmployee,
      addExpense,
      updateExpense,
      deleteExpense,
    ]
  );

  // Keep local data saved between page refreshes.
  // This does not yet connect CRUD operations to the backend.
  useMemo(() => {
    saveBusinessData(data);
  }, [data]);

  return (
    <BusinessDataContext.Provider value={value}>
      {children}
    </BusinessDataContext.Provider>
  );
}

export function useBusinessData() {
  const context = useContext(BusinessDataContext);

  if (!context) {
    throw new Error(
      "useBusinessData must be used inside BusinessDataProvider"
    );
  }

  return context;
}
