
import { useMemo, useState } from "react";
import {
  Search,
  IndianRupee,
  Wallet,
  Users,
  X,
  Plus,
  History,
} from "lucide-react";
import { useBusinessData } from "../context/BusinessDataContext";

export default function CreditAccounts() {
  const { sales, updateSale, showToast } = useBusinessData();

  const [search, setSearch] = useState("");
  const [selectedSale, setSelectedSale] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentDate, setPaymentDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [paymentNote, setPaymentNote] = useState("");
  const [saving, setSaving] = useState(false);

  const getPaid = (sale) =>
    Number(sale.paidAmount ?? sale.amount ?? 0);

  const getBalance = (sale) =>
    Math.max(0, Number(sale.amount || 0) - getPaid(sale));

  const creditSales = sales.filter(
    (sale) => getBalance(sale) > 0
  );

  const totalOutstanding = creditSales.reduce(
    (sum, sale) => sum + getBalance(sale),
    0
  );

  const totalCustomers = new Set(
    creditSales.map((sale) =>
      `${sale.customer || "Unknown"}-${sale.mobile || ""}`.toLowerCase()
    )
  ).size;

  const customerAccounts = useMemo(() => {
    const grouped = {};

    creditSales.forEach((sale) => {
      const key =
        `${sale.customer || "Unknown"}-${sale.mobile || ""}`;

      if (!grouped[key]) {
        grouped[key] = {
          customer: sale.customer || "Unknown",
          mobile: sale.mobile || "",
          balance: 0,
          invoices: [],
        };
      }

      grouped[key].balance += getBalance(sale);
      grouped[key].invoices.push(sale);
    });

    return Object.values(grouped).filter((account) =>
      `${account.customer} ${account.mobile}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [sales, search]);

  const openPayment = (sale) => {
    setSelectedSale(sale);
    setPaymentAmount("");
    setPaymentDate(new Date().toISOString().slice(0, 10));
    setPaymentNote("");
  };

  const recordPayment = async (e) => {
    e.preventDefault();

    if (!selectedSale || saving) return;

    const amount = Number(paymentAmount);
    const balance = getBalance(selectedSale);

    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      amount > balance
    ) {
      alert("Enter a valid payment amount not exceeding the balance.");
      return;
    }

    const payment = {
      id: Date.now(),
      amount,
      date: paymentDate,
      note: paymentNote.trim(),
    };

    const newPaidAmount = getPaid(selectedSale) + amount;
    const newBalance = Math.max(
      0,
      Number(selectedSale.amount) - newPaidAmount
    );

    const updatedSale = {
      ...selectedSale,
      paidAmount: newPaidAmount,
      balance: newBalance,
      paymentStatus: newBalance === 0 ? "Paid" : "Partial",
      payments: [
        ...(selectedSale.payments || []),
        payment,
      ],
    };

    try {
      setSaving(true);

      await updateSale(selectedSale.id, updatedSale);

      setSelectedSale(null);
      setPaymentAmount("");
      setPaymentNote("");

      showToast?.("Payment saved successfully!");
    } catch (error) {
      console.error("Payment save error:", error);
      showToast?.(
        error.response?.data?.message || "Failed to save payment."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-2xl font-bold text-stone-800">
          Credit Accounts
        </h1>
        <p className="text-sm text-stone-500 mt-1">
          Manage customer outstanding balances and received payments.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

        <div className="bg-white border border-stone-100 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-stone-500">Total Outstanding</p>
            <IndianRupee className="text-red-600" />
          </div>
          <h2 className="text-2xl font-bold mt-3 text-red-700">
            ₹{totalOutstanding.toLocaleString("en-IN")}
          </h2>
        </div>

        <div className="bg-white border border-stone-100 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-stone-500">
              Customers with Credit
            </p>
            <Users className="text-orange-600" />
          </div>
          <h2 className="text-2xl font-bold mt-3">
            {totalCustomers}
          </h2>
        </div>

      </div>

      <div className="bg-white border border-stone-100 rounded-2xl p-5">

        <div className="relative mb-5">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
            size={18}
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer or mobile number..."
            className="w-full border border-stone-200 rounded-xl py-3 pl-10 pr-4 outline-none focus:border-red-800"
          />
        </div>

        <div className="space-y-5">

          {customerAccounts.map((account) => (
            <div
              key={`${account.customer}-${account.mobile}`}
              className="border border-stone-200 rounded-xl overflow-hidden"
            >

              <div className="bg-stone-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

                <div>
                  <h3 className="font-bold text-stone-800">
                    {account.customer}
                  </h3>

                  <p className="text-xs text-stone-500 mt-1">
                    {account.mobile || "No mobile number"}
                  </p>

                  <p className="text-xs text-stone-500 mt-1">
                    {account.invoices.length} outstanding sale(s)
                  </p>
                </div>

                <div>
                  <p className="text-xs text-stone-500">
                    Customer Outstanding
                  </p>
                  <p className="text-xl font-bold text-red-700">
                    ₹{account.balance.toLocaleString("en-IN")}
                  </p>
                </div>

              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left min-w-[650px]">

                  <thead className="text-stone-500 bg-white">
                    <tr>
                      <th className="p-3">Product</th>
                      <th className="p-3">Sale Date</th>
                      <th className="p-3">Total</th>
                      <th className="p-3">Paid</th>
                      <th className="p-3">Balance</th>
                      <th className="p-3">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {account.invoices.map((sale) => (
                      <tr
                        key={sale.id}
                        className="border-t border-stone-100"
                      >
                        <td className="p-3">
                          {sale.product}
                          <div className="text-xs text-stone-400">
                            {sale.quantity} {sale.unit || "KG"}
                          </div>
                        </td>

                        <td className="p-3">{sale.date}</td>

                        <td className="p-3">
                          ₹{Number(sale.amount).toLocaleString("en-IN")}
                        </td>

                        <td className="p-3">
                          ₹{getPaid(sale).toLocaleString("en-IN")}
                        </td>

                        <td className="p-3 font-semibold text-red-700">
                          ₹{getBalance(sale).toLocaleString("en-IN")}
                        </td>

                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => openPayment(sale)}
                            className="bg-[#7f1d1d] hover:bg-[#991b1b] text-white px-3 py-2 rounded-lg text-xs flex items-center gap-1"
                          >
                            <Plus size={14} />
                            Receive Payment
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>

              {account.invoices.some(
                (sale) => (sale.payments || []).length > 0
              ) && (
                <div className="p-4 border-t border-stone-100">

                  <p className="text-sm font-semibold mb-2 flex items-center gap-2">
                    <History size={16} />
                    Payment History
                  </p>

                  {account.invoices.map((sale) =>
                    (sale.payments || []).map((payment) => (
                      <div
                        key={`${sale.id}-${payment.id}`}
                        className="text-xs text-stone-600 flex flex-wrap justify-between gap-2 py-2 border-t border-stone-100"
                      >
                        <span>
                          {sale.product} · {payment.date}
                          {payment.note ? ` · ${payment.note}` : ""}
                        </span>

                        <span className="font-semibold text-green-700">
                          ₹{Number(payment.amount).toLocaleString("en-IN")}
                        </span>
                      </div>
                    ))
                  )}

                </div>
              )}

            </div>
          ))}

          {customerAccounts.length === 0 && (
            <div className="text-center py-10 text-stone-500">
              <Wallet size={32} className="mx-auto mb-3 text-stone-300" />
              <p className="font-medium">
                No outstanding credit accounts.
              </p>
              <p className="text-xs mt-1">
                Credit sales will appear here automatically.
              </p>
            </div>
          )}

        </div>
      </div>

      {selectedSale && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

          <div className="bg-white rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">

            <div className="flex justify-between items-center mb-5">
              <h2 className="text-xl font-bold">
                Receive Payment
              </h2>

              <button
                type="button"
                onClick={() => setSelectedSale(null)}
                aria-label="Close payment form"
                disabled={saving}
              >
                <X />
              </button>
            </div>

            <div className="bg-stone-50 rounded-xl p-4 mb-4 space-y-2">

              <p className="font-semibold">
                {selectedSale.customer}
              </p>

              <p className="text-sm text-stone-500">
                {selectedSale.product}
              </p>

              <div className="flex justify-between text-sm">
                <span>Outstanding Balance</span>
                <strong className="text-red-700">
                  ₹{getBalance(selectedSale).toLocaleString("en-IN")}
                </strong>
              </div>

            </div>

            <form onSubmit={recordPayment} className="space-y-4">

              <div>
                <label className="text-sm font-medium">
                  Payment Amount (₹)
                </label>

                <input
                  required
                  type="number"
                  min="0.01"
                  max={getBalance(selectedSale)}
                  step="0.01"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  className="w-full border rounded-xl p-3 mt-1"
                  placeholder="Enter received amount"
                  disabled={saving}
                />
              </div>

              <div>
                <label className="text-sm font-medium">
                  Payment Date
                </label>

                <input
                  required
                  type="date"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className="w-full border rounded-xl p-3 mt-1"
                  disabled={saving}
                />
              </div>

              <div>
                <label className="text-sm font-medium">
                  Note (Optional)
                </label>

                <input
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  className="w-full border rounded-xl p-3 mt-1"
                  placeholder="Payment note"
                  disabled={saving}
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-[#7f1d1d] hover:bg-[#991b1b] disabled:opacity-60 text-white py-3 rounded-xl font-semibold"
              >
                {saving ? "Saving..." : "Save Payment"}
              </button>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
