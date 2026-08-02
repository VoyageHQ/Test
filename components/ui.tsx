"use client";

import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { createPortal } from "react-dom";
import NextLink from "next/link";
import { cn } from "@/lib/utils";
import { Check, ChevronDown, Cross, Loader } from "./icons";

/* ================================================================== Button */

type ButtonVariant = "primary" | "secondary" | "tertiary" | "error" | "warning" | "ghost";
type ButtonSize = "tiny" | "small" | "medium" | "large";

const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    "bg-gray-1000 text-background-100 hover:bg-gray-1000/85 disabled:bg-gray-100 disabled:text-gray-700",
  secondary:
    "bg-background-100 text-gray-1000 shadow-[inset_0_0_0_1px_var(--ds-gray-400)] hover:bg-gray-100 disabled:text-gray-600",
  tertiary: "bg-transparent text-gray-1000 hover:bg-gray-100 disabled:text-gray-600",
  error: "bg-red-800 text-white hover:bg-red-900 disabled:bg-red-300 disabled:text-red-600",
  warning: "bg-amber-800 text-black hover:bg-amber-900 disabled:bg-amber-300",
  ghost: "bg-transparent text-gray-900 hover:text-gray-1000",
};

const buttonSizes: Record<ButtonSize, string> = {
  tiny: "h-6 px-1.5 text-xs rounded-md gap-1",
  small: "h-8 px-2.5 text-sm rounded-md gap-1.5",
  medium: "h-9 px-3 text-sm rounded-md gap-2",
  large: "h-12 px-5 text-base rounded-lg gap-2",
};

export interface ButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "prefix"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  prefix?: ReactNode;
  suffix?: ReactNode;
  href?: string;
  external?: boolean;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "medium",
    loading,
    prefix,
    suffix,
    href,
    external,
    fullWidth,
    className,
    children,
    disabled,
    ...props
  },
  ref
) {
  const classes = cn(
    "inline-flex items-center justify-center font-medium whitespace-nowrap select-none",
    "transition-[background-color,color,box-shadow,opacity] duration-150",
    "disabled:cursor-not-allowed",
    buttonVariants[variant],
    buttonSizes[size],
    fullWidth && "w-full",
    className
  );

  const inner = (
    <>
      {loading ? <Loader size={size === "large" ? 18 : 15} /> : prefix}
      {children}
      {suffix}
    </>
  );

  if (href && !disabled) {
    if (external) {
      return (
        <a href={href} target="_blank" rel="noreferrer noopener" className={classes}>
          {inner}
        </a>
      );
    }
    return (
      <NextLink href={href} className={classes}>
        {inner}
      </NextLink>
    );
  }

  return (
    <button ref={ref} className={classes} disabled={disabled || loading} {...props}>
      {inner}
    </button>
  );
});

/* =================================================================== Badge */

type BadgeVariant =
  | "gray"
  | "gray-subtle"
  | "blue"
  | "blue-subtle"
  | "purple"
  | "purple-subtle"
  | "amber"
  | "amber-subtle"
  | "red"
  | "red-subtle"
  | "pink"
  | "pink-subtle"
  | "green"
  | "green-subtle"
  | "teal"
  | "inverted";

const badgeVariants: Record<BadgeVariant, string> = {
  gray: "bg-gray-700 text-background-100",
  "gray-subtle": "bg-gray-200 text-gray-900",
  blue: "bg-blue-700 text-white",
  "blue-subtle": "bg-blue-200 text-blue-900",
  purple: "bg-purple-700 text-white",
  "purple-subtle": "bg-purple-200 text-purple-900",
  amber: "bg-amber-700 text-black",
  "amber-subtle": "bg-amber-200 text-amber-900",
  red: "bg-red-800 text-white",
  "red-subtle": "bg-red-200 text-red-900",
  pink: "bg-pink-700 text-white",
  "pink-subtle": "bg-pink-200 text-pink-900",
  green: "bg-green-700 text-white",
  "green-subtle": "bg-green-200 text-green-900",
  teal: "bg-teal-700 text-white",
  inverted: "bg-gray-1000 text-background-100",
};

export function Badge({
  variant = "gray-subtle",
  size = "sm",
  className,
  children,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant; size?: "sm" | "md" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full font-medium whitespace-nowrap",
        size === "sm" ? "h-5 px-2 text-[11px]" : "h-6 px-2.5 text-xs",
        badgeVariants[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

/* ==================================================================== Card */

export function Card({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-xl border border-gray-400 bg-background-100 overflow-hidden",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("px-6 pt-6 pb-4", className)} {...props}>
      {children}
    </div>
  );
}

export function CardBody({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("px-6 py-4", className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 border-t border-gray-400 bg-background-200 px-6 py-3",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/* =================================================================== Input */

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "prefix" | "size"> {
  label?: string;
  hint?: string;
  error?: string;
  prefix?: ReactNode;
  suffix?: ReactNode;
  inputSize?: "small" | "medium" | "large";
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, prefix, suffix, inputSize = "medium", className, id, ...props },
  ref
) {
  const auto = useId();
  const inputId = id ?? auto;
  const heights = { small: "h-8 text-sm", medium: "h-10 text-sm", large: "h-12 text-base" };

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="mb-2 block text-sm font-medium text-gray-1000">
          {label}
        </label>
      )}
      <div
        className={cn(
          "flex w-full items-center gap-2 rounded-md border bg-background-100 px-3",
          "transition-colors focus-within:border-gray-1000",
          error ? "border-red-800" : "border-gray-400",
          heights[inputSize],
          className
        )}
      >
        {prefix && <span className="shrink-0 text-gray-700">{prefix}</span>}
        <input
          ref={ref}
          id={inputId}
          className="w-full bg-transparent text-gray-1000 outline-none placeholder:text-gray-700 disabled:cursor-not-allowed disabled:text-gray-700"
          {...props}
        />
        {suffix && <span className="shrink-0 text-gray-700">{suffix}</span>}
      </div>
      {(hint || error) && (
        <p className={cn("mt-2 text-xs", error ? "text-red-900" : "text-gray-900")}>
          {error || hint}
        </p>
      )}
    </div>
  );
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; hint?: string }>(
  function Textarea({ label, hint, className, id, ...props }, ref) {
    const auto = useId();
    const areaId = id ?? auto;
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={areaId} className="mb-2 block text-sm font-medium text-gray-1000">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={areaId}
          className={cn(
            "w-full rounded-md border border-gray-400 bg-background-100 px-3 py-2 text-sm text-gray-1000",
            "outline-none transition-colors placeholder:text-gray-700 focus:border-gray-1000",
            className
          )}
          {...props}
        />
        {hint && <p className="mt-2 text-xs text-gray-900">{hint}</p>}
      </div>
    );
  }
);

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & { label?: string; selectSize?: "small" | "medium" }>(
  function Select({ label, className, id, children, selectSize = "medium", ...props }, ref) {
    const auto = useId();
    const selectId = id ?? auto;
    // `className` sizes the wrapper so a Select can sit inline in a flex
    // toolbar; the control itself always fills it. It replaces the default
    // full width rather than merging, so `w-auto` actually wins.
    return (
      <div className={className ?? "w-full"}>
        {label && (
          <label htmlFor={selectId} className="mb-2 block text-sm font-medium text-gray-1000">
            {label}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            className={cn(
              "w-full appearance-none rounded-md border border-gray-400 bg-background-100 pl-3 pr-9 text-sm text-gray-1000",
              "outline-none transition-colors focus:border-gray-1000 cursor-pointer",
              "disabled:cursor-not-allowed disabled:text-gray-700",
              selectSize === "small" ? "h-8" : "h-10"
            )}
            {...props}
          >
            {children}
          </select>
          <ChevronDown
            size={14}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-700"
          />
        </div>
      </div>
    );
  }
);

/* ================================================================== Switch */

export function Switch({
  checked,
  onCheckedChange,
  disabled,
  label,
}: {
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200",
        checked ? "bg-blue-700" : "bg-gray-400",
        disabled && "cursor-not-allowed opacity-50"
      )}
    >
      <span
        className={cn(
          "inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform duration-200",
          checked ? "translate-x-[19px]" : "translate-x-[3px]"
        )}
      />
    </button>
  );
}

/* ================================================================ Checkbox */

export function Checkbox({
  checked,
  onCheckedChange,
  label,
  disabled,
}: {
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
  label?: ReactNode;
  disabled?: boolean;
}) {
  return (
    <label className={cn("inline-flex cursor-pointer items-center gap-2", disabled && "cursor-not-allowed opacity-50")}>
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
        className={cn(
          "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
          checked ? "border-blue-700 bg-blue-700 text-white" : "border-gray-500 bg-background-100"
        )}
      >
        {checked && <Check size={11} />}
      </button>
      {label && <span className="text-sm text-gray-1000">{label}</span>}
    </label>
  );
}

/* ==================================================================== Tabs */

export function Tabs({
  tabs,
  active,
  onChange,
  className,
}: {
  tabs: { id: string; label: ReactNode; count?: number }[];
  active: string;
  onChange: (id: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("no-scrollbar flex gap-1 overflow-x-auto border-b border-gray-400", className)}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            "relative -mb-px flex items-center gap-1.5 whitespace-nowrap px-3 pb-3 pt-1 text-sm transition-colors",
            active === tab.id
              ? "text-gray-1000 after:absolute after:inset-x-0 after:-bottom-px after:h-px after:bg-gray-1000"
              : "text-gray-900 hover:text-gray-1000"
          )}
        >
          {tab.label}
          {tab.count !== undefined && (
            <span className="rounded bg-gray-200 px-1.5 py-0.5 text-[11px] text-gray-900">{tab.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}

/* ================================================================= Skeleton */

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-md", className)} />;
}

/* =================================================================== Avatar */

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg,#FF4D4D,#F9CB28)",
  "linear-gradient(135deg,#7928CA,#FF0080)",
  "linear-gradient(135deg,#0070F3,#00DFD8)",
  "linear-gradient(135deg,#FF0080,#7928CA)",
  "linear-gradient(135deg,#50E3C2,#0070F3)",
  "linear-gradient(135deg,#F5A623,#FF4D4D)",
  "linear-gradient(135deg,#79FFE1,#0070F3)",
  "linear-gradient(135deg,#E100FF,#7F00FF)",
];

export function Avatar({
  name,
  size = 24,
  square,
  className,
}: {
  name: string;
  size?: number;
  square?: boolean;
  className?: string;
}) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h << 5) - h + name.charCodeAt(i);
  const gradient = AVATAR_GRADIENTS[Math.abs(h) % AVATAR_GRADIENTS.length];
  const initials = name
    .split(/[\s-_]+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-semibold text-white",
        square ? "rounded-md" : "rounded-full",
        className
      )}
      style={{ width: size, height: size, background: gradient, fontSize: size * 0.4 }}
      title={name}
    >
      {initials}
    </span>
  );
}

/* ==================================================================== Note */

export function Note({
  type = "default",
  title,
  children,
  className,
  action,
}: {
  type?: "default" | "success" | "error" | "warning" | "info";
  title?: string;
  children: ReactNode;
  className?: string;
  action?: ReactNode;
}) {
  const styles = {
    default: "border-gray-400 bg-background-200 text-gray-1000",
    success: "border-green-400 bg-green-100 text-green-900",
    error: "border-red-400 bg-red-100 text-red-900",
    warning: "border-amber-400 bg-amber-100 text-amber-900",
    info: "border-blue-400 bg-blue-100 text-blue-900",
  };
  return (
    <div className={cn("flex items-start gap-3 rounded-lg border p-4 text-sm", styles[type], className)}>
      <div className="flex-1">
        {title && <p className="mb-1 font-medium">{title}</p>}
        <div className="leading-relaxed">{children}</div>
      </div>
      {action}
    </div>
  );
}

/* =================================================================== Modal */

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  width = 480,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
  width?: number;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!open || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 animate-fade-in bg-black/50 backdrop-blur-[2px]" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full animate-scale-in overflow-hidden rounded-xl border border-gray-400 bg-background-100 shadow-menu"
        style={{ maxWidth: width }}
      >
        {(title || description) && (
          <div className="border-b border-gray-400 px-6 py-5">
            {title && <h2 className="text-heading-2 text-gray-1000">{title}</h2>}
            {description && <p className="mt-1.5 text-sm text-gray-900">{description}</p>}
          </div>
        )}
        {children && <div className="max-h-[60vh] overflow-y-auto px-6 py-5">{children}</div>}
        {footer && (
          <div className="flex items-center justify-end gap-3 border-t border-gray-400 bg-background-200 px-6 py-4">
            {footer}
          </div>
        )}
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-md p-1 text-gray-700 transition-colors hover:bg-gray-200 hover:text-gray-1000"
        >
          <Cross size={16} />
        </button>
      </div>
    </div>,
    document.body
  );
}

/* ============================================================ Dropdown menu */

export function Menu({
  trigger,
  children,
  align = "start",
  width = 220,
  className,
}: {
  trigger: ReactNode;
  children: ReactNode | ((close: () => void) => ReactNode);
  align?: "start" | "end";
  width?: number;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = useCallback(() => setOpen(false), []);

  return (
    <div ref={ref} className={cn("relative", className)}>
      <div onClick={() => setOpen((o) => !o)}>{trigger}</div>
      {open && (
        <div
          className={cn(
            "absolute z-50 mt-1.5 animate-scale-in origin-top overflow-hidden rounded-lg border border-gray-400 bg-background-100 p-1 shadow-menu",
            align === "end" ? "right-0" : "left-0"
          )}
          style={{ minWidth: width }}
        >
          {typeof children === "function" ? children(close) : children}
        </div>
      )}
    </div>
  );
}

export function MenuItem({
  children,
  onClick,
  href,
  icon,
  suffix,
  danger,
  disabled,
  external,
}: {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  icon?: ReactNode;
  suffix?: ReactNode;
  danger?: boolean;
  disabled?: boolean;
  external?: boolean;
}) {
  const classes = cn(
    "flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm transition-colors text-left",
    danger ? "text-red-900 hover:bg-red-100" : "text-gray-1000 hover:bg-gray-200",
    disabled && "pointer-events-none opacity-50"
  );
  const inner = (
    <>
      {icon && <span className="shrink-0 text-gray-900">{icon}</span>}
      <span className="flex-1 truncate">{children}</span>
      {suffix && <span className="shrink-0 text-xs text-gray-700">{suffix}</span>}
    </>
  );
  if (href) {
    return external ? (
      <a href={href} target="_blank" rel="noreferrer" className={classes} onClick={onClick}>
        {inner}
      </a>
    ) : (
      <NextLink href={href} className={classes} onClick={onClick}>
        {inner}
      </NextLink>
    );
  }
  return (
    <button type="button" className={classes} onClick={onClick} disabled={disabled}>
      {inner}
    </button>
  );
}

export function MenuDivider() {
  return <div className="my-1 h-px bg-gray-400" />;
}

export function MenuLabel({ children }: { children: ReactNode }) {
  return <div className="px-2.5 py-1.5 text-xs font-medium text-gray-700">{children}</div>;
}

/* ================================================================= Tooltip */

export function Tooltip({
  content,
  children,
  side = "top",
}: {
  content: ReactNode;
  children: ReactNode;
  side?: "top" | "bottom" | "left" | "right";
}) {
  const [show, setShow] = useState(false);
  const positions = {
    top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
    bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
    left: "right-full top-1/2 -translate-y-1/2 mr-2",
    right: "left-full top-1/2 -translate-y-1/2 ml-2",
  };
  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
      onFocus={() => setShow(true)}
      onBlur={() => setShow(false)}
    >
      {children}
      {show && (
        <span
          role="tooltip"
          className={cn(
            "pointer-events-none absolute z-[60] animate-fade-in whitespace-nowrap rounded-md bg-gray-1000 px-2 py-1 text-xs font-medium text-background-100 shadow-medium",
            positions[side]
          )}
        >
          {content}
        </span>
      )}
    </span>
  );
}

/* ===================================================================== Kbd */

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-[20px] items-center justify-center rounded border border-gray-400 bg-background-200 px-1 font-sans text-[11px] font-medium text-gray-900">
      {children}
    </kbd>
  );
}

/* =================================================================== Toast */

type Toast = { id: string; message: string; type?: "default" | "success" | "error"; action?: { label: string; onClick: () => void } };

const ToastContext = createContext<{ toast: (t: Omit<Toast, "id">) => void }>({ toast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((t: Omit<Toast, "id">) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { ...t, id }]);
    setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 5000);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[200] flex w-[min(380px,calc(100vw-32px))] flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto flex animate-slide-up items-center gap-3 rounded-lg border p-3 text-sm shadow-large",
              t.type === "error"
                ? "border-red-400 bg-red-100 text-red-900"
                : t.type === "success"
                  ? "border-green-400 bg-green-100 text-green-900"
                  : "border-gray-400 bg-background-100 text-gray-1000"
            )}
          >
            <span className="flex-1">{t.message}</span>
            {t.action && (
              <button
                onClick={() => {
                  t.action!.onClick();
                  setToasts((prev) => prev.filter((x) => x.id !== t.id));
                }}
                className="shrink-0 font-medium underline underline-offset-2"
              >
                {t.action.label}
              </button>
            )}
            <button
              onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
              className="shrink-0 text-gray-700 hover:text-gray-1000"
              aria-label="Dismiss"
            >
              <Cross size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/* ================================================================== Spinner */

export function Spinner({ size = 20 }: { size?: number }) {
  return <Loader size={size} className="text-gray-700" />;
}

/* ============================================================== Empty state */

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-400 px-6 py-16 text-center">
      {icon && <div className="mb-4 text-gray-700">{icon}</div>}
      <h3 className="text-heading-2 text-gray-1000">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-sm text-gray-900">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/* =============================================================== Accordion */

export function Accordion({ items }: { items: { question: string; answer: ReactNode }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="divide-y divide-gray-400 border-y border-gray-400">
      {items.map((item, i) => (
        <div key={i}>
          <button
            onClick={() => setOpen(open === i ? null : i)}
            className="flex w-full items-center justify-between gap-4 py-5 text-left"
            aria-expanded={open === i}
          >
            <span className="text-base font-medium text-gray-1000">{item.question}</span>
            <ChevronDown
              size={18}
              className={cn(
                "shrink-0 text-gray-700 transition-transform duration-200",
                open === i && "rotate-180"
              )}
            />
          </button>
          {open === i && (
            <div className="animate-fade-in pb-5 text-sm leading-relaxed text-gray-900">{item.answer}</div>
          )}
        </div>
      ))}
    </div>
  );
}

/* =========================================================== Copy to clipboard */

export function CopyButton({ value, label }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
        } catch {
          /* clipboard unavailable — still show feedback */
        }
        setCopied(true);
        toast({ message: label ? `Copied ${label}` : "Copied to clipboard" });
        setTimeout(() => setCopied(false), 1500);
      }}
      className="rounded p-1 text-gray-700 transition-colors hover:bg-gray-200 hover:text-gray-1000"
      aria-label="Copy"
    >
      {copied ? <Check size={14} /> : <CopyGlyph />}
    </button>
  );
}

function CopyGlyph() {
  return (
    <svg width={14} height={14} viewBox="0 0 16 16" fill="none">
      <rect x="5.75" y="5.75" width="8.5" height="8.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M10.25 5.75v-2a1.5 1.5 0 00-1.5-1.5h-5a1.5 1.5 0 00-1.5 1.5v5a1.5 1.5 0 001.5 1.5h2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ================================================================ Progress */

export function Progress({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-gray-200", className)}>
      <div
        className="h-full rounded-full bg-blue-700 transition-[width] duration-500 ease-out"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

/* ============================================================ useIsomorphic */

export const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;
