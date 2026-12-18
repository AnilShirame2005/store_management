export function roundNumber(value, decimals = 2) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  const factor = 10 ** decimals;
  return Math.round(num * factor) / factor;
}

export function formatMonthLabel(monthKey, short = false) {
  if (!monthKey || !/^\d{4}-\d{2}$/.test(monthKey)) return monthKey || "";
  const [year, month] = monthKey.split("-").map(Number);
  const dateObj = new Date(Date.UTC(year, month - 1, 1));
  return dateObj.toLocaleDateString("en-IN", {
    month: short ? "short" : "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function mapStockRow(row) {
  return {
    id: Number(row.id),
    name: row.name,
    quantity: roundNumber(row.quantity),
    minStock: roundNumber(row.min_stock),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapPurchaseRow(row) {
  return {
    id: Number(row.id),
    supplier: row.supplier,
    material: row.material,
    quantity: roundNumber(row.quantity),
    amount: roundNumber(row.amount),
    date: String(row.purchase_date).slice(0, 10),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapSaleRow(row) {
  return {
    id: Number(row.id),
    customer: row.customer,
    product: row.product,
    quantity: roundNumber(row.quantity),
    amount: roundNumber(row.amount),
    date: String(row.sale_date).slice(0, 10),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapEmployeeRow(row) {
  return {
    id: Number(row.id),
    name: row.name,
    mobile: row.mobile,
    role: row.role,
    salary: roundNumber(row.salary),
    joiningDate: String(row.joining_date).slice(0, 10),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapExpenseRow(row) {
  return {
    id: Number(row.id),
    category: row.category,
    description: row.description || "",
    amount: roundNumber(row.amount),
    date: String(row.expense_date).slice(0, 10),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
