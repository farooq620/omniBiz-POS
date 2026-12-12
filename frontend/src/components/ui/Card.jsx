export default function Card({ children, className = "", ...props }) {
  return (
    <div className={`bg-surface-card border border-outline rounded-lg shadow-card ${className}`} {...props}>
      {children}
    </div>
  );
}