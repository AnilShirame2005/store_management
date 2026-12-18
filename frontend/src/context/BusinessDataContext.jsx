
import { createContext, useContext, useMemo, useState } from "react";

const BusinessDataContext = createContext(null);

const initialStock = [
  { id: 1, name: "Red Chilli Powder", quantity: 120, minStock: 30 },
  { id: 2, name: "Turmeric Powder", quantity: 85, minStock: 20 },
  { id: 3, name: "Coriander Powder", quantity: 65, minStock: 20 },
  { id: 4, name: "Garam Masala", quantity: 45, minStock: 15 },
];

const initialPurchases = [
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
];

const initialSales = [
  {
    id: 1,
    customer: "Shree Stores",
    product: "Red Chilli Powder",
    quantity: 20,
    unit: "KG",
    amount: 5000,
    date: "2026-12-15",
  },
  {
    id: 2,
    customer: "Ganesh Traders",
    product: "Turmeric Powder",
    quantity: 15,
    unit: "KG",
    amount: 3000,
    date: "2026-12-14",
  },
];

export function BusinessDataProvider({ children }) {
  const [stock, setStock] = useState(initialStock);
  const [purchases, setPurchases] = useState(initialPurchases);
  const [sales, setSales] = useState(initialSales);
  const [employees, setEmployees] = useState([]);
  const [expenses, setExpenses] = useState([]);

  const value = useMemo(
    () => ({
      stock,
      setStock,
      purchases,
      setPurchases,
      sales,
      setSales,
      employees,
      setEmployees,
      expenses,
      setExpenses,
    }),
    [stock, purchases, sales, employees, expenses]
  );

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
