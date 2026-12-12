const TONES = {
  success: "bg-emerald-50 text-status-success border-emerald-200",
  warning: "bg-amber-50 text-status-warning border-amber-200",
  danger: "bg-red-50 text-status-danger border-red-200",
  neutral: "bg-surface-subtle text-on-surface-variant border-outline",
  info: "bg-surface-container-low text-primary border-primary/20",
};

export default function Badge({ children, tone = "neutral", className = "" }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-mono font-medium border ${TONES[tone]} ${className}`}>
      {children}
    </span>
  );
}