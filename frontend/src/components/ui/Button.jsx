export default function Button({ children, variant = "primary", size = "md", className = "", as: Comp = "button", ...props }) {
  const base = "inline-flex items-center justify-center gap-2 font-display font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
  const sizes = { sm: "px-3 py-1.5 text-sm", md: "px-4 py-2.5 text-sm", lg: "px-6 py-3 text-base" };
  const variants = {
    primary: "bg-primary text-white hover:bg-primary-dark",
    secondary: "bg-secondary text-white hover:bg-secondary-dark shadow-sm",
    whatsapp: "bg-whatsapp text-white hover:opacity-90",
    outline: "bg-white text-ink border border-outline hover:bg-surface-subtle",
    ghost: "bg-transparent text-primary hover:bg-surface-container-low",
    danger: "bg-status-danger text-white hover:opacity-90",
  };
  return (
    <Comp className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props}>
      {children}
    </Comp>
  );
}