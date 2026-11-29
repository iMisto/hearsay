import type { ReactNode } from "react";

/** A key on the keyboard, shown wherever a shortcut is offered. */
export function Kbd({ children }: { children: ReactNode }) {
	return (
		<kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-sm border border-border bg-muted px-1 font-sans text-xs font-medium text-foreground">
			{children}
		</kbd>
	);
}
