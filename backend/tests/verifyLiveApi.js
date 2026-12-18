import "dotenv/config";
import assert from "node:assert/strict";

const BASE_URL = `http://127.0.0.1:${process.env.PORT || 5000}/api`;

async function request(path, { method = "GET", token, body } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const json = await res.json();
  return { status: res.status, json };
}

async function runLiveVerification() {
  const email = process.env.OWNER_EMAIL?.trim();
  const password = process.env.OWNER_PASSWORD;

  if (!email || !password) {
    throw new Error(
      "Set OWNER_EMAIL and OWNER_PASSWORD in backend/.env before running live API verification."
    );
  }

  console.log("1. Checking /api/health...");
  const health = await request("/health");
  assert.equal(health.status, 200);
  assert.equal(health.json.success, true);
  assert.equal(health.json.data.database, "connected");

  console.log("2. Checking unauthorized protection...");
  const unauth = await request("/stock");
  assert.equal(unauth.status, 401);

  console.log("3. Checking invalid login rejection...");
  const badLogin = await request("/auth/login", {
    method: "POST",
    body: { email, password: "wrong-password-123" },
  });
  assert.equal(badLogin.status, 401);

  console.log("4. Checking owner login & /auth/me...");
  const loginRes = await request("/auth/login", {
    method: "POST",
    body: { email, password },
  });
  assert.equal(loginRes.status, 200);
  const token = loginRes.json.data.token;
  assert.ok(token);
  assert.equal(loginRes.json.data.user.password_hash, undefined);

  const meRes = await request("/auth/me", { token });
  assert.equal(meRes.status, 200);
  assert.equal(meRes.json.data.email, email.toLowerCase());

  const createdIds = {
    stock: [],
    purchases: [],
    sales: [],
    employees: [],
    expenses: [],
  };

  try {
    console.log("5. Checking Stock CRUD + duplicate & invalid ID checks...");
    const badId = await request("/stock/abc", { token });
    assert.equal(badId.status, 400);

    const s1 = await request("/stock", {
      method: "POST",
      token,
      body: { name: "__test_chilli__", quantity: 10, minStock: 15 },
    });
    assert.equal(s1.status, 201);
    createdIds.stock.push(s1.json.data.id);

    const sDup = await request("/stock", {
      method: "POST",
      token,
      body: { name: "__TEST_CHILLI__", quantity: 5, minStock: 2 },
    });
    assert.equal(sDup.status, 409);

    const sUpd = await request(`/stock/${s1.json.data.id}`, {
      method: "PUT",
      token,
      body: { name: "__test_chilli__", quantity: 12, minStock: 15 },
    });
    assert.equal(sUpd.status, 200);
    assert.equal(sUpd.json.data.quantity, 12);

    console.log("6. Checking Purchases CRUD...");
    const p1 = await request("/purchases", {
      method: "POST",
      token,
      body: {
        supplier: "__test_supplier__",
        material: "__test_chilli__",
        quantity: 50,
        amount: 12500,
        date: "2026-12-15",
      },
    });
    assert.equal(p1.status, 201);
    createdIds.purchases.push(p1.json.data.id);

    console.log("7. Checking Sales CRUD...");
    const sa1 = await request("/sales", {
      method: "POST",
      token,
      body: {
        customer: "__test_customer__",
        product: "__test_chilli__",
        quantity: 10,
        amount: 3500,
        date: "2026-12-16",
      },
    });
    assert.equal(sa1.status, 201);
    createdIds.sales.push(sa1.json.data.id);

    console.log("8. Checking Employees CRUD + duplicate mobile check...");
    const emp1 = await request("/employees", {
      method: "POST",
      token,
      body: {
        name: "__test_worker__",
        mobile: "9999988888",
        role: "Packing Worker",
        salary: 12000,
        joiningDate: "2026-12-01",
      },
    });
    assert.equal(emp1.status, 201);
    createdIds.employees.push(emp1.json.data.id);

    const empDup = await request("/employees", {
      method: "POST",
      token,
      body: {
        name: "__test_worker_2__",
        mobile: "9999988888",
        role: "Helper",
        salary: 10000,
        joiningDate: "2026-12-02",
      },
    });
    assert.equal(empDup.status, 409);

    console.log("9. Checking Expenses CRUD...");
    const ex1 = await request("/expenses", {
      method: "POST",
      token,
      body: {
        category: "Transport",
        description: "__test_diesel__",
        amount: 5000,
        date: "2026-12-18",
      },
    });
    assert.equal(ex1.status, 201);
    createdIds.expenses.push(ex1.json.data.id);

    console.log("10. Checking Dashboard summary, monthly, daily, recent, low-stock...");
    const sum = await request("/dashboard/summary?month=2026-12", { token });
    assert.equal(sum.status, 200);
    assert.ok(sum.json.data.sales.totalAmount >= 3500);
    assert.ok(sum.json.data.expenses.totalAmount >= 5000);

    const monthly = await request("/dashboard/monthly-performance?year=2026", {
      token,
    });
    assert.equal(monthly.status, 200);
    assert.ok(Array.isArray(monthly.json.data));

    const daily = await request(
      "/dashboard/daily-summary?startDate=2026-12-01&endDate=2026-12-31",
      { token }
    );
    assert.equal(daily.status, 200);

    const recent = await request("/dashboard/recent-transactions?limit=5", {
      token,
    });
    assert.equal(recent.status, 200);

    const low = await request("/dashboard/low-stock", { token });
    assert.equal(low.status, 200);
    assert.ok(low.json.data.items.some((i) => i.id === s1.json.data.id));

    console.log("11. Checking Migration import + safe duplicate retry...");
    const imp1 = await request("/migration/import", {
      method: "POST",
      token,
      body: {
        stock: [
          { name: "__test_chilli__", quantity: 12, minStock: 15 },
          { name: "__test_invalid__", quantity: -5, minStock: 1 },
        ],
      },
    });
    assert.equal(imp1.status, 200);
    assert.equal(imp1.json.data.details.stock.skippedDuplicates, 1);
    assert.equal(imp1.json.data.details.stock.failed, 1);

    console.log("All live TiDB API checks PASSED.");
  } finally {
    console.log("Cleaning up test records...");
    for (const id of createdIds.stock) {
      await request(`/stock/${id}`, { method: "DELETE", token });
    }
    for (const id of createdIds.purchases) {
      await request(`/purchases/${id}`, { method: "DELETE", token });
    }
    for (const id of createdIds.sales) {
      await request(`/sales/${id}`, { method: "DELETE", token });
    }
    for (const id of createdIds.employees) {
      await request(`/employees/${id}`, { method: "DELETE", token });
    }
    for (const id of createdIds.expenses) {
      await request(`/expenses/${id}`, { method: "DELETE", token });
    }
  }
}

runLiveVerification().catch((err) => {
  console.error("Live verification failed:", err);
  process.exit(1);
});
