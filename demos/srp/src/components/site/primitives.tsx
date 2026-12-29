import { Check, Globe, Info, Lock, Users } from "lucide-react";
import type { ReactNode } from "react";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { STATUS_LABEL } from "@/lib/demo/logic";
import type { Access, AppStatus } from "@/lib/demo/types";
import { cn } from "@/lib/utils";

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("eyebrow text-muted-foreground", className)}>{children}</p>;
}

const STATUS_STYLE: Record<AppStatus, string> = {
  draft: "bg-muted text-foreground border-border",
  submitted: "bg-teal-soft text-teal-deep border-teal/30",
  "in-review": "bg-brand-soft text-foreground border-brand",
  "requested-evidence": "bg-danger-soft text-destructive border-destructive/40",
  approved: "bg-success-soft text-success border-success/40",
};

export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: AppStatus }) {
  return <Chip className={STATUS_STYLE[status]}>{STATUS_LABEL[status]}</Chip>;
}

const ACCESS: Record<Access, { label: string; icon: typeof Globe; cls: string }> = {
  public: { label: "Public", icon: Globe, cls: "bg-card text-foreground border-border" },
  members: { label: "Members", icon: Users, cls: "bg-teal-soft text-teal-deep border-teal/30" },
  committee: { label: "Committee", icon: Lock, cls: "bg-ink text-ink-foreground border-ink" },
};

export function AccessBadge({ access }: { access: Access }) {
  const a = ACCESS[access];
  const Icon = a.icon;
  return (
    <Chip className={a.cls}>
      <Icon className="size-3" aria-hidden="true" />
      {a.label}
    </Chip>
  );
}

export function DemoNote({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "flex items-start gap-2 border-l-4 border-brand bg-brand-soft px-3 py-2 text-sm text-foreground",
        className,
      )}
    >
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span className="min-w-0">{children}</span>
    </p>
  );
}

export function FormError({ id, children }: { id?: string; children: ReactNode }) {
  if (!children) return null;
  return (
    <p
      id={id}
      role="alert"
      className="border-l-4 border-destructive bg-danger-soft px-3 py-2 text-sm font-medium text-destructive"
    >
      {children}
    </p>
  );
}

export function EmptyState({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="border border-dashed border-input bg-card px-6 py-10 text-center">
      <p className="font-display text-xl">{title}</p>
      {children ? <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{children}</p> : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export interface PickOption {
  value: string;
  label: string;
}

/** Labelled select. An empty-string value is represented internally as "__all". */
export function Pick({
  id,
  label,
  value,
  onChange,
  options,
  className,
  hideLabel,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: PickOption[];
  className?: string;
  hideLabel?: boolean;
}) {
  return (
    <div className={cn("min-w-0 space-y-1.5", className)}>
      <Label htmlFor={id} className={hideLabel ? "sr-only" : undefined}>
        {label}
      </Label>
      <Select value={value === "" ? "__all" : value} onValueChange={(v) => onChange(v === "__all" ? "" : v)}>
        <SelectTrigger id={id} className="w-full bg-card" aria-label={hideLabel ? label : undefined}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value === "" ? "__all" : o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

/** Progress through the application statuses; "Evidence requested" appears only while current. */
export function StatusStepper({ status }: { status: AppStatus }) {
  const steps: AppStatus[] =
    status === "requested-evidence"
      ? ["draft", "submitted", "in-review", "requested-evidence", "approved"]
      : ["draft", "submitted", "in-review", "approved"];
  const index = steps.indexOf(status);
  return (
    <ol className="flex flex-wrap gap-x-1 gap-y-2" aria-label={`Status: ${STATUS_LABEL[status]}`}>
      {steps.map((s, i) => {
        const done = i < index;
        const current = i === index;
        return (
          <li key={s} className="flex items-center gap-1 text-xs">
            <span
              className={cn(
                "flex size-5 items-center justify-center rounded-full border text-[10px] font-semibold",
                done && "border-foreground bg-foreground text-background",
                current && "border-foreground bg-brand text-brand-foreground",
                !done && !current && "border-input text-muted-foreground",
              )}
              aria-hidden="true"
            >
              {done ? <Check className="size-3" /> : i + 1}
            </span>
            <span className={cn(current ? "font-semibold" : "text-muted-foreground")}>
              {STATUS_LABEL[s]}
              {current ? <span className="sr-only"> (current)</span> : null}
            </span>
            {i < steps.length - 1 ? <span className="mx-1 h-px w-3 bg-input" aria-hidden="true" /> : null}
          </li>
        );
      })}
    </ol>
  );
}

export function Stepper({
  value,
  onChange,
  label,
  max = 20,
}: {
  value: number;
  onChange: (n: number) => void;
  label: string;
  max?: number;
}) {
  const btn =
    "flex size-9 items-center justify-center border border-input bg-card text-lg leading-none hover:bg-accent disabled:opacity-40 disabled:cursor-not-allowed";
  return (
    <div className="inline-flex items-center" role="group" aria-label={label}>
      <button
        type="button"
        className={cn(btn, "rounded-l-sm")}
        onClick={() => onChange(Math.max(0, value - 1))}
        disabled={value <= 0}
        aria-label={`Decrease ${label}`}
      >
        −
      </button>
      <output className="flex h-9 w-10 items-center justify-center border-y border-input bg-card text-sm font-semibold tabular-nums" aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        className={cn(btn, "rounded-r-sm")}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={`Increase ${label}`}
      >
        +
      </button>
    </div>
  );
}
