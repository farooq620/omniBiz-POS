import { formatMoney } from "../../lib/currency";

function CartItemRow({ item, currency, onQtyChange, onRemove }) {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-outline last:border-0">
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-ink truncate">{item.name}</div>
        <div className="text-xs text-on-surface-variant font-mono">{formatMoney(item.price, currency)} each</div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={() => onQtyChange(item.productId, item.qty - 1)}
          className="w-7 h-7 rounded-md border border-outline text-ink flex items-center justify-center hover:bg-surface-subtle"
        >
          −
        </button>
        <span className="w-8 text-center font-mono text-sm">{item.qty}</span>
        <button
          onClick={() => onQtyChange(item.productId, item.qty + 1)}
          disabled={item.qty >= item.stockQty}
          className="w-7 h-7 rounded-md border border-outline text-ink flex items-center justify-center hover:bg-surface-subtle disabled:opacity-40"
        >
          +
        </button>
      </div>

      <div className="w-20 text-right font-mono text-sm font-semibold text-ink shrink-0">
        {formatMoney(item.price * item.qty, currency)}
      </div>

      <button onClick={() => onRemove(item.productId)} className="text-on-surface-variant hover:text-status-danger shrink-0 text-lg leading-none px-1">
        ×
      </button>
    </div>
  );
}

export default function CartList({ items, currency, onQtyChange, onRemove, onClear }) {
  if (items.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-on-surface-variant">
        Cart is empty. Scan a barcode or search a product to begin.
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-end mb-1">
        <button onClick={onClear} className="text-xs font-semibold text-status-danger">Clear cart</button>
      </div>
      {items.map((item) => (
        <CartItemRow key={item.productId} item={item} currency={currency} onQtyChange={onQtyChange} onRemove={onRemove} />
      ))}
    </div>
  );
}