import { CheckCircle2, AlertCircle, X } from "lucide-react";
import { useBusinessData } from "../context/BusinessDataContext";

export default function ToastBanner() {
  const { toast, dismissToast } = useBusinessData();

  if (!toast) return null;

  const isError = toast.type === "error";

  return (
    <div className="fixed bottom-5 right-5 z-[80] max-w-sm print:hidden">
      <div
        className={`flex items-center gap-3 rounded-xl border px-4 py-3 shadow-lg ${
          isError
            ? "border-red-200 bg-red-50 text-red-800"
            : "border-green-200 bg-white text-stone-800"
        }`}
        role="status"
      >
        {isError ? (
          <AlertCircle size={19} className="text-red-600 shrink-0" />
        ) : (
          <CheckCircle2 size={19} className="text-green-600 shrink-0" />
        )}
        <p className="text-sm font-medium">{toast.message}</p>
        <button
          type="button"
          onClick={dismissToast}
          className="ml-1 rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-600"
          aria-label="Dismiss notification"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
