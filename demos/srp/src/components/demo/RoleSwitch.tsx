import { Pick } from "@/components/site/primitives";
import { ROLE_LABEL, useDemo } from "@/lib/demo/store";
import type { Role } from "@/lib/demo/types";

const ROLES: Role[] = ["public", "member", "committee", "admin"];

/** Simulated role switch. It changes what the demo lists; it is not authentication. */
export function RoleSwitch({ id, className, hideLabel }: { id: string; className?: string; hideLabel?: boolean }) {
  const { state, setRole } = useDemo();
  return (
    <Pick
      id={id}
      label="Simulated role"
      value={state.role}
      onChange={(v) => setRole(v as Role)}
      options={ROLES.map((r) => ({ value: r, label: ROLE_LABEL[r] }))}
      {...(className ? { className } : {})}
      {...(hideLabel ? { hideLabel } : {})}
    />
  );
}
