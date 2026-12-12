const TONES = {
  error: "bg-red-50 border-red-200 text-status-danger",
  success: "bg-emerald-50 border-emerald-200 text-status-success",
  info: "bg-surface-container-low border-primary/20 text-primary",
};

export default function Alert({ tone = "info", children }) {
  if (!children) return null;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`text-sm rounded-lg border px-3 py-2.5 ${TONES[tone]}`}
    >
      {children}
    </div>
  );
}