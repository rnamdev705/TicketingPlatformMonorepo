type AlertVariant = "error" | "success" | "info";

type AlertProps = {
  variant: AlertVariant;
  title?: string;
  className?: string;
  children: React.ReactNode;
};

const variantStyles: Record<AlertVariant, string> = {
  error: "bg-red-900/30 border-red-700/50 text-red-200",
  success: "bg-emerald-900/30 border-emerald-700/50 text-emerald-200",
  info: "bg-slate-800/40 border-slate-600/50 text-slate-300",
};

const iconByVariant: Record<AlertVariant, string> = {
  error: "✕",
  success: "✓",
  info: "ℹ",
};

export function Alert({ variant, title, className = "", children }: AlertProps) {
  const role = variant === "error" ? "alert" : "status";

  return (
    <div
      role={role}
      aria-live={variant === "error" ? "assertive" : "polite"}
      className={`flex gap-3 p-4 rounded-lg border ${variantStyles[variant]} ${className}`}
    >
      <span className="shrink-0 w-5 h-5 flex items-center justify-center text-sm font-medium">
        {iconByVariant[variant]}
      </span>
      <div className="min-w-0">
        {title && <p className="font-medium mb-0.5">{title}</p>}
        <p className="text-sm">{children}</p>
      </div>
    </div>
  );
}
