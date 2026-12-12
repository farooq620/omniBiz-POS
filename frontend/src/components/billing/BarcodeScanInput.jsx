import { useEffect, useRef } from "react";

// Scanner "keyboard" ki tarah type karta hai. Isliye ye box scan hote hi khud focus
// mein aa jata hai — lekin sirf load hone par aur agla scan process hone ke baad,
// kabhi bhi doosre input se focus cheenta nahi.
export default function BarcodeScanInput({ value, onChange, onSubmit, disabled }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!disabled) ref.current?.focus();
  }, [disabled]);

  function handleKeyDown(e) {
    if (e.key === "Enter" && value.trim()) {
      e.preventDefault();
      onSubmit(value.trim());
    }
  }

  return (
    <div className="flex gap-2">
      <input
        ref={ref}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Scan barcode or type SKU, then press Enter…"
        className="flex-1 px-4 py-3 rounded-lg border-2 border-primary/30 focus:border-primary bg-white text-base font-mono text-ink focus:outline-none"
      />
      <button
        type="button"
        onClick={() => value.trim() && onSubmit(value.trim())}
        disabled={disabled || !value.trim()}
        className="px-4 rounded-lg bg-primary text-white font-display font-semibold text-sm disabled:opacity-40"
      >
        Add
      </button>
    </div>
  );
}