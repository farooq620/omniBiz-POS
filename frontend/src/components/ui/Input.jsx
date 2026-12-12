export default function Input({ label, error, className = "", ...props }) {
  return (
    <label className="flex flex-col gap-1.5">
      {label && <span className="text-sm font-medium text-ink">{label}</span>}
      <input
        className={`px-3 py-2.5 rounded-lg border ${error ? "border-status-danger" : "border-outline"} bg-white text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary ${className}`}
        {...props}
      />
      {error && <span className="text-xs text-status-danger">{error}</span>}
    </label>
  );
}

export function Select({ label, error, children, className = "", ...props }) {
  return (
    <label className="flex flex-col gap-1.5">
      {label && <span className="text-sm font-medium text-ink">{label}</span>}
      <select
        className={`px-3 py-2.5 rounded-lg border ${error ? "border-status-danger" : "border-outline"} bg-white text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <span className="text-xs text-status-danger">{error}</span>}
    </label>
  );
}