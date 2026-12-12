import { useState } from "react";

export default function PasswordInput({ label, error, className = "", ...props }) {
  const [show, setShow] = useState(false);

  return (
    <label className="flex flex-col gap-1.5">
      {label && <span className="text-sm font-medium text-ink">{label}</span>}
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          className={`w-full px-3 py-2.5 pr-16 rounded-lg border ${
            error ? "border-status-danger" : "border-outline"
          } bg-white text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary ${className}`}
          {...props}
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setShow((v) => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-primary"
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>
      {error && <span className="text-xs text-status-danger">{error}</span>}
    </label>
  );
}