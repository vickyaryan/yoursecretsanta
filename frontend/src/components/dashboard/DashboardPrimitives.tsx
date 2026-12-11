"use client";

import React, { useRef } from "react";
import { AlertTriangle, Inbox } from "lucide-react";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-xs transition hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-taupe">{label}</p>
        {Icon && (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-muted text-burgundy">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </div>
      <p className="mt-2 font-serif text-3xl font-semibold text-foreground">{value}</p>
      {hint && <p className="mt-1 text-xs text-taupe">{hint}</p>}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const s = status.toUpperCase();
  let cls = "bg-surface-muted text-foreground";
  if (["DELIVERED", "CAPTURED", "ACTIVE", "APPROVED", "PAID"].includes(s)) {
    cls = "bg-emerald-50 text-emerald-800 border border-emerald-200";
  } else if (["CANCELLED", "FAILED", "REFUNDED", "ARCHIVED"].includes(s)) {
    cls = "bg-red-50 text-red-800 border border-red-200";
  } else if (["PENDING", "PROCESSING", "DRAFT"].includes(s)) {
    cls = "bg-amber-50 text-amber-800 border border-amber-200";
  } else if (["CONFIRMED", "SHIPPED", "OUT_FOR_DELIVERY", "PACKED"].includes(s)) {
    cls = "bg-burgundy/10 text-burgundy border border-burgundy/20";
  }

  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${cls}`}>
      {status.replace(/_/g, " ")}
    </span>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-border bg-surface p-10 text-center">
      <Inbox className="mx-auto h-10 w-10 text-gold" aria-hidden="true" />
      <h3 className="mt-3 font-serif text-2xl font-semibold text-foreground">{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-taupe">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-200 bg-red-50/70 p-6 text-center text-red-900"
    >
      <AlertTriangle className="mx-auto h-8 w-8 text-red-700" aria-hidden="true" />
      <p className="mt-2 text-sm font-semibold">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 rounded-full bg-red-700 px-5 py-1.5 text-xs font-semibold text-white hover:bg-red-800"
        >
          Retry
        </button>
      )}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3 rounded-2xl border border-border bg-surface p-5">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="h-10 animate-pulse rounded-xl bg-surface-muted" />
      ))}
    </div>
  );
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel = "Confirm",
  onConfirm,
  trigger,
}: {
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  trigger: (open: () => void) => React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <>
      {trigger(() => setOpen(true))}
      <dialog
        ref={ref}
        onCancel={() => setOpen(false)}
        aria-labelledby="confirm-dialog-title"
        className="m-auto w-[90vw] max-w-md rounded-3xl border border-border bg-surface p-6 shadow-2xl"
      >
        <h2 id="confirm-dialog-title" className="font-serif text-2xl font-semibold text-foreground">
          {title}
        </h2>
        <p className="mt-2 text-sm text-taupe">{message}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            autoFocus
            onClick={() => setOpen(false)}
            className="rounded-full border border-border px-5 py-2 text-xs font-semibold text-foreground"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onConfirm();
            }}
            className="rounded-full bg-burgundy px-5 py-2 text-xs font-semibold text-background"
          >
            {confirmLabel}
          </button>
        </div>
      </dialog>
    </>
  );
}
