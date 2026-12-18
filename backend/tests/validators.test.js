import test from "node:test";
import assert from "node:assert/strict";
import {
  validateEmployeePayload,
  validateExpensePayload,
  validateLoginPayload,
  validatePositiveId,
  validatePurchasePayload,
  validateSalePayload,
  validateStockPayload,
} from "../utils/validators.js";
import {
  mapEmployeeRow,
  mapExpenseRow,
  mapPurchaseRow,
  mapSaleRow,
  mapStockRow,
} from "../utils/formatters.js";
import { buildDateFilterClause } from "../services/calculationService.js";

test("validatePositiveId accepts positive integers and rejects invalid ids", () => {
  assert.equal(validatePositiveId("1"), 1);
  assert.equal(validatePositiveId(42), 42);
  assert.equal(validatePositiveId("0"), null);
  assert.equal(validatePositiveId("-5"), null);
  assert.equal(validatePositiveId("abc"), null);
  assert.equal(validatePositiveId("12.5"), null);
});

test("validateStockPayload validates material name, quantity, and minStock", () => {
  const valid = validateStockPayload({
    name: "  Red Chilli Powder ",
    quantity: 120,
    minStock: 30,
  });
  assert.deepEqual(valid.data, {
    name: "Red Chilli Powder",
    quantity: 120,
    minStock: 30,
  });

  assert.ok(validateStockPayload({ name: "", quantity: 10, minStock: 5 }).error);
  assert.ok(validateStockPayload({ name: "Haldi", quantity: -1, minStock: 5 }).error);
  assert.ok(validateStockPayload({ name: "Haldi", quantity: 10, minStock: -2 }).error);
});

test("validatePurchasePayload validates positive quantity/amount and calendar date", () => {
  const valid = validatePurchasePayload({
    supplier: "Ganesh Suppliers",
    material: "Red Chilli Powder",
    quantity: 50,
    amount: 12500,
    date: "2026-12-15",
  });
  assert.equal(valid.error, undefined);
  assert.equal(valid.data.amount, 12500);

  assert.ok(
    validatePurchasePayload({
      supplier: "Ganesh",
      material: "Chilli",
      quantity: 0,
      amount: 100,
      date: "2026-12-15",
    }).error
  );
  assert.ok(
    validatePurchasePayload({
      supplier: "Ganesh",
      material: "Chilli",
      quantity: 10,
      amount: 100,
      date: "2026-02-30",
    }).error
  );
});

test("validateSalePayload enforces positive numeric values and valid dates", () => {
  const valid = validateSalePayload({
    customer: "Sharma Stores",
    product: "Garam Masala",
    quantity: 5.5,
    amount: 2750,
    date: "2026-12-14",
  });
  assert.equal(valid.error, undefined);
  assert.equal(valid.data.quantity, 5.5);

  assert.ok(
    validateSalePayload({
      customer: "Sharma",
      product: "Masala",
      quantity: 5,
      amount: 0,
      date: "2026-12-14",
    }).error
  );
});

test("validateEmployeePayload enforces 10-digit mobile and non-negative salary", () => {
  const valid = validateEmployeePayload({
    name: "Rahul Patil",
    mobile: "9876543210",
    role: "Packing Worker",
    salary: 12000,
    joiningDate: "2026-01-10",
  });
  assert.equal(valid.error, undefined);
  assert.equal(valid.data.mobile, "9876543210");

  assert.ok(
    validateEmployeePayload({
      name: "Rahul",
      mobile: "98765",
      role: "Worker",
      salary: 12000,
      joiningDate: "2026-01-10",
    }).error
  );
  assert.ok(
    validateEmployeePayload({
      name: "Rahul",
      mobile: "9876543210",
      role: "Worker",
      salary: -100,
      joiningDate: "2026-01-10",
    }).error
  );
});

test("validateExpensePayload validates category, optional description, amount, and date", () => {
  const valid = validateExpensePayload({
    category: "Electricity",
    description: "",
    amount: 2400,
    date: "2026-12-14",
  });
  assert.equal(valid.error, undefined);
  assert.equal(valid.data.description, "");

  assert.ok(
    validateExpensePayload({
      category: "",
      amount: 2400,
      date: "2026-12-14",
    }).error
  );
});

test("validateLoginPayload validates email and non-empty password", () => {
  const valid = validateLoginPayload({
    email: " Owner@LonkarMasale.com ",
    password: "secret-password",
  });
  assert.equal(valid.data.email, "owner@lonkarmasale.com");

  assert.ok(validateLoginPayload({ email: "invalid", password: "123" }).error);
});

test("row mappers preserve exact frontend camelCase schema", () => {
  assert.deepEqual(
    mapStockRow({
      id: 1,
      name: "Haldi",
      quantity: "85.50",
      min_stock: "20.00",
      created_at: "2026-12-01",
      updated_at: "2026-12-01",
    }),
    {
      id: 1,
      name: "Haldi",
      quantity: 85.5,
      minStock: 20,
      createdAt: "2026-12-01",
      updatedAt: "2026-12-01",
    }
  );

  assert.equal(
    mapPurchaseRow({
      id: 2,
      supplier: "Ganesh",
      material: "Chilli",
      quantity: 50,
      amount: 12500,
      purchase_date: "2026-12-15",
    }).date,
    "2026-12-15"
  );

  assert.equal(
    mapSaleRow({
      id: 3,
      customer: "Sharma",
      product: "Chilli",
      quantity: 10,
      amount: 3500,
      sale_date: "2026-12-16",
    }).date,
    "2026-12-16"
  );

  assert.equal(
    mapEmployeeRow({
      id: 4,
      name: "Rahul",
      mobile: "9876543210",
      role: "Worker",
      salary: 12000,
      joining_date: "2026-01-10",
    }).joiningDate,
    "2026-01-10"
  );

  assert.equal(
    mapExpenseRow({
      id: 5,
      category: "Rent",
      description: "Godown",
      amount: 5000,
      expense_date: "2026-12-10",
    }).date,
    "2026-12-10"
  );
});

test("buildDateFilterClause generates parameterized SQL for month and range", () => {
  const monthFilter = buildDateFilterClause("sale_date", { month: "2026-02" });
  assert.equal(monthFilter.sql, " AND sale_date >= ? AND sale_date <= ?");
  assert.deepEqual(monthFilter.params, ["2026-02-01", "2026-02-28"]);

  assert.throws(() =>
    buildDateFilterClause("sale_date", { month: "2026-13" })
  );
});
