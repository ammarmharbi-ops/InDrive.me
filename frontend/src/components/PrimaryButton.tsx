import clsx from "clsx";
import { ButtonHTMLAttributes } from "react";

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
}

const PrimaryButton = ({ className, loading, children, disabled, ...rest }: PrimaryButtonProps) => (
  <button
    type="button"
    className={clsx(
      "flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-gray-900 transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-70",
      className
    )}
    disabled={disabled || loading}
    {...rest}
  >
    {loading && (
      <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-gray-900 border-t-transparent" />
    )}
    {children}
  </button>
);

export default PrimaryButton;
