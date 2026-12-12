import Button from "../ui/Button";
import { Select } from "../ui/Input";
import { formatMoney } from "../../lib/currency";

export default function BillSummary({
  subtotal, discount, onDiscountChange, tax, onTaxChange,
  paidAmount, onPaidAmountChange, paymentMethod, onPaymentMethodChange,
  currency, onCheckout, checkingOut, disabled,
}) {
  const total = Math.max(subtotal - Number(discount || 0) + Number(tax || 0), 0);

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-ink">Discount</span>
          <input type="number" min="0" step="0.01" value={discount}
            onChange={(e) => onDiscountChange(e.target.value)}
            className="px-3 py-2 rounded-lg border border-outline text-sm" />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-ink">Tax</span>
          <input type="number" min="0" step="0.01" value={tax}
            onChange={(e) => onTaxChange(e.target.value)}
            className="px-3 py-2 rounded-lg border border-outline text-sm" />
        </label>
      </div>

      <div className="border-t border-outline pt-3 space-y-1.5 text-sm">
        <div className="flex justify-between"><span className="text-on-surface-variant">Subtotal</span><span className="font-mono">{formatMoney(subtotal, currency)}</span></div>
        <div className="flex justify-between"><span className="text-on-surface-variant">Discount</span><span className="font-mono">− {formatMoney(discount || 0, currency)}</span></div>
        <div className="flex justify-between"><span className="text-on-surface-variant">Tax</span><span className="font-mono">+ {formatMoney(tax || 0, currency)}</span></div>
        <div className="flex justify-between text-base font-display font-bold text-ink pt-1.5 border-t border-outline">
          <span>Total</span><span>{formatMoney(total, currency)}</span>
        </div>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-ink">Amount paid</span>
        <input type="number" min="0" step="0.01" value={paidAmount}
          onChange={(e) => onPaidAmountChange(e.target.value)}
          className="px-3 py-2 rounded-lg border border-outline text-sm" />
      </label>

      <Select label="Payment method" value={paymentMethod} onChange={(e) => onPaymentMethodChange(e.target.value)}>
        <option value="cash">Cash</option>
        <option value="card">Card</option>
        <option value="online">Online</option>
      </Select>

      <Button size="lg" onClick={onCheckout} disabled={disabled || checkingOut} className="w-full mt-1">
        {checkingOut ? "Processing…" : `Complete Sale — ${formatMoney(total, currency)}`}
      </Button>
    </div>
  );
}