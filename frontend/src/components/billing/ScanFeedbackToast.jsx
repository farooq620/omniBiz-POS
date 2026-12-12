// Chota notification jo scan/add hote hi 2 second dikhta hai, phir khud gayab ho jata hai.
export default function ScanFeedbackToast({ toast }) {
  if (!toast) return null;

  const tones = {
    success: "bg-status-success text-white",
    error: "bg-status-danger text-white",
    warning: "bg-status-warning text-white",
  };

  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50">
      <div className={`px-4 py-2.5 rounded-lg shadow-raised text-sm font-semibold ${tones[toast.type] || tones.success}`}>
        {toast.message}
      </div>
    </div>
  );
}