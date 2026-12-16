import type { ReactNode } from "react";

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-4 border-y py-14">
      <div className="max-w-md space-y-2">
        <h2 className="display text-2xl">{title}</h2>
        {children && <p className="text-muted-foreground">{children}</p>}
      </div>
      {action}
    </div>
  );
}
