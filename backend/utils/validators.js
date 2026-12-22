
import { roundNumber } from "./formatters.js";

export function validatePositiveId(value) {
  const str = String(value ?? "").trim();
  if (!/^\d+$/.test(str)) return null;

  const num = Number(str);

  if (!Number.isSafeInteger(num) || num <= 0) return null;

  return num;
}

export function validateNonEmptyString(value, label, maxLength = 150) {
  if (typeof value !== "string") {
    return { error: `${label} is required.` };
  }

  const trimmed = value.trim();

  if (!trimmed) {
    return { error: `${label} is required.` };
  }

  if (trimmed.length > maxLength) {
    return {
      error: `${label} must not exceed ${maxLength} characters.`,
    };
  }

  return { value: trimmed };
}

export function validateOptionalString(value, label, maxLength = 255) {
  if (value === undefined || value === null) {
    return { value: "" };
  }

  if (typeof value !== "string") {
    return { error: `${label} must be a text value.` };
  }

  const trimmed = value.trim();

  if (trimmed.length > maxLength) {
    return {
      error: `${label} must not exceed ${maxLength} characters.`,
    };
  }

  return { value: trimmed };
}

export function validateNonNegativeDecimal(value, label) {
  if (value === "" || value === null || value === undefined) {
    return { error: `${label} is required.` };
  }

  const num = Number(value);

  if (!Number.isFinite(num) || num < 0) {
    return { error: `${label} must be 0 or greater.` };
  }

  return { value: roundNumber(num, 2) };
}

export function validatePositiveDecimal(value, label) {
  if (value === "" || value === null || value === undefined) {
    return { error: `${label} is required.` };
  }

  const num = Number(value);

  if (!Number.isFinite(num) || num <= 0) {
    return { error: `${label} must be greater than 0.` };
  }

  return { value: roundNumber(num, 2) };
}

export function validateISODate(value, label) {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value.trim())
  ) {
    return {
      error: `${label} must be a valid date in YYYY-MM-DD format.`,
    };
  }

  const trimmed = value.trim();
  const [year, month, day] = trimmed.split("-").map(Number);

  const parsed = new Date(
    Date.UTC(year, month - 1, day)
  );

  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return { error: `${label} is not a valid calendar date.` };
  }

  return { value: trimmed };
}

export function isValidMonthKey(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}$/.test(value)) {
    return false;
  }

  const month = Number(value.split("-")[1]);

  return month >= 1 && month <= 12;
}

export function validateMobile(value) {
  if (typeof value !== "string" && typeof value !== "number") {
    return {
      error: "Please enter a valid 10-digit mobile number.",
    };
  }

  const trimmed = String(value).trim();

  if (!/^\d{10}$/.test(trimmed)) {
    return {
      error: "Please enter a valid 10-digit mobile number.",
    };
  }

  return { value: trimmed };
}

export function validateEmail(value) {
  if (typeof value !== "string") {
    return { error: "Valid email address is required." };
  }

  const trimmed = value.trim().toLowerCase();

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) ||
    trimmed.length > 160
  ) {
    return { error: "Valid email address is required." };
  }

  return { value: trimmed };
}

export function validateLoginPayload(body = {}) {
  const emailRes = validateEmail(body.email);

  if (emailRes.error) return { error: emailRes.error };

  if (typeof body.password !== "string" || !body.password) {
    return { error: "Password is required." };
  }

  return {
    data: {
      email: emailRes.value,
      password: body.password,
    },
  };
}

export function validateStockPayload(body = {}) {
  const nameRes = validateNonEmptyString(
    body.name,
    "Material name",
    150
  );

  if (nameRes.error) return { error: nameRes.error };

  const qtyRes = validateNonNegativeDecimal(
    body.quantity,
    "Available quantity (KG)"
  );

  if (qtyRes.error) return { error: qtyRes.error };

  const minRes = validateNonNegativeDecimal(
    body.minStock,
    "Minimum stock level (KG)"
  );

  if (minRes.error) return { error: minRes.error };

  return {
    data: {
      name: nameRes.value,
      quantity: qtyRes.value,
      minStock: minRes.value,
    },
  };
}

export function validatePurchasePayload(body = {}) {
  const supplierRes = validateNonEmptyString(
    body.supplier,
    "Supplier name",
    150
  );

  if (supplierRes.error) return { error: supplierRes.error };

  const materialRes = validateNonEmptyString(
    body.material,
    "Material name",
    150
  );

  if (materialRes.error) return { error: materialRes.error };

  const qtyRes = validatePositiveDecimal(
    body.quantity,
    "Quantity (KG)"
  );

  if (qtyRes.error) return { error: qtyRes.error };

  const amountRes = validatePositiveDecimal(
    body.amount,
    "Purchase amount (INR)"
  );

  if (amountRes.error) return { error: amountRes.error };

  const dateRes = validateISODate(
    body.date,
    "Purchase date"
  );

  if (dateRes.error) return { error: dateRes.error };

  return {
    data: {
      supplier: supplierRes.value,
      material: materialRes.value,
      quantity: qtyRes.value,
      amount: amountRes.value,
      date: dateRes.value,
    },
  };
}

export function validateSalePayload(body = {}) {
  const customerRes = validateNonEmptyString(
    body.customer,
    "Customer name",
    150
  );

  if (customerRes.error) return { error: customerRes.error };

  const productRes = validateNonEmptyString(
    body.product,
    "Product name",
    150
  );

  if (productRes.error) return { error: productRes.error };

  const qtyRes = validatePositiveDecimal(
    body.quantity,
    "Quantity (KG)"
  );

  if (qtyRes.error) return { error: qtyRes.error };

  const amountRes = validatePositiveDecimal(
    body.amount,
    "Sale amount (INR)"
  );

  if (amountRes.error) return { error: amountRes.error };

  const dateRes = validateISODate(
    body.date,
    "Sale date"
  );

  if (dateRes.error) return { error: dateRes.error };

  let mobile = "";

  if (
    body.mobile !== undefined &&
    body.mobile !== null &&
    body.mobile !== ""
  ) {
    const mobileRes = validateMobile(body.mobile);

    if (mobileRes.error) return { error: mobileRes.error };

    mobile = mobileRes.value;
  }

  const paidRes = validateNonNegativeDecimal(
    body.paidAmount ?? body.amount,
    "Paid amount (INR)"
  );

  if (paidRes.error) return { error: paidRes.error };

  if (paidRes.value > amountRes.value) {
    return {
      error: "Paid amount cannot exceed sale amount.",
    };
  }

  const balance = roundNumber(
    amountRes.value - paidRes.value
  );

  const stockId =
    body.stockId === undefined ||
    body.stockId === null ||
    body.stockId === ""
      ? null
      : validatePositiveId(body.stockId);

  if (body.stockId && !stockId) {
    return { error: "Please select a valid stock item." };
  }

  const payments = Array.isArray(body.payments)
    ? body.payments
    : [];

  return {
    data: {
      customer: customerRes.value,
      product: productRes.value,
      quantity: qtyRes.value,
      amount: amountRes.value,
      date: dateRes.value,
      mobile,
      stockId,
      paidAmount: paidRes.value,
      balance,
      paymentStatus:
        balance === 0
          ? "Paid"
          : paidRes.value > 0
            ? "Partial"
            : "Credit",
      payments,
    },
  };
}

export function validateWastagePayload(body = {}) {
  const stockId = validatePositiveId(body.stockId);

  if (!stockId) {
    return {
      error: "Please select a valid stock item.",
    };
  }

  const quantityRes = validatePositiveDecimal(
    body.quantity,
    "Wastage quantity (KG)"
  );

  if (quantityRes.error) return { error: quantityRes.error };

  const dateRes = validateISODate(
    body.date,
    "Wastage date"
  );

  if (dateRes.error) return { error: dateRes.error };

  return {
    data: {
      stockId,
      quantity: quantityRes.value,
      date: dateRes.value,
    },
  };
}

export function validateEmployeePayload(body = {}) {
  const nameRes = validateNonEmptyString(
    body.name,
    "Employee name",
    150
  );

  if (nameRes.error) return { error: nameRes.error };

  const mobileRes = validateMobile(body.mobile);

  if (mobileRes.error) return { error: mobileRes.error };

  const roleRes = validateNonEmptyString(
    body.role,
    "Job role",
    100
  );

  if (roleRes.error) return { error: roleRes.error };

  const salaryRes = validateNonNegativeDecimal(
    body.salary,
    "Monthly salary (INR)"
  );

  if (salaryRes.error) return { error: salaryRes.error };

  const dateRes = validateISODate(
    body.joiningDate,
    "Joining date"
  );

  if (dateRes.error) return { error: dateRes.error };

  return {
    data: {
      name: nameRes.value,
      mobile: mobileRes.value,
      role: roleRes.value,
      salary: salaryRes.value,
      joiningDate: dateRes.value,
    },
  };
}

export function validateExpensePayload(body = {}) {
  const categoryRes = validateNonEmptyString(
    body.category,
    "Expense category",
    100
  );

  if (categoryRes.error) return { error: categoryRes.error };

  const descRes = validateOptionalString(
    body.description,
    "Description",
    255
  );

  if (descRes.error) return { error: descRes.error };

  const amountRes = validatePositiveDecimal(
    body.amount,
    "Expense amount (INR)"
  );

  if (amountRes.error) return { error: amountRes.error };

  const dateRes = validateISODate(
    body.date,
    "Expense date"
  );

  if (dateRes.error) return { error: dateRes.error };

  return {
    data: {
      category: categoryRes.value,
      description: descRes.value,
      amount: amountRes.value,
      date: dateRes.value,
    },
  };
}
