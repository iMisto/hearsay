import { Dialog, DialogBackdrop, DialogContent } from "@ui-sdk/react/dialog";
import { cn } from "cn";
import type { ReactNode } from "react";
import { PanelHeader } from "../molecules/PanelHeader";

const PLACEMENT = {
	/** Along the bottom, so the street stays in view above it. */
	bottom:
		"mt-auto mb-4 h-[min(34rem,calc(100dvh-6rem))] w-[min(46rem,calc(100%-2rem))]",
	center: "h-[min(40rem,calc(100dvh-2rem))] w-[min(60rem,calc(100%-2rem))]",
	compact: "max-h-[calc(100dvh-2rem)] w-[min(38rem,calc(100%-2rem))]",
};

/**
 * A panel over the street: dialogue, notebook or accusation.
 * It is a dialog, so it takes focus, closes on Escape, and the street cannot be reached under it.
 */
export function Panel({
	open,
	onClose,
	title,
	subtitle,
	placement,
	initialFocus,
	children,
}: {
	open: boolean;
	onClose: () => void;
	title: string;
	subtitle?: string | undefined;
	placement: keyof typeof PLACEMENT;
	/** A selector for what gets focus on opening; the panel itself by default. */
	initialFocus?: string | undefined;
	children: ReactNode;
}) {
	return (
		<Dialog
			open={open}
			onOpenChange={(next) => {
				if (!next) onClose();
			}}
		>
			<DialogBackdrop className="bg-background/60 transition-opacity duration-(--duration-overlay) ease-out data-ending-style:opacity-0 data-starting-style:opacity-0" />
			<DialogContent
				initialFocus={initialFocus ?? "content"}
				className={cn(
					"gap-0 overflow-hidden rounded-lg border-border bg-card p-0 text-card-foreground shadow-floating transition-[opacity,translate] duration-(--duration-overlay) ease-out data-ending-style:translate-y-2 data-ending-style:opacity-0 data-starting-style:translate-y-2 data-starting-style:opacity-0",
					PLACEMENT[placement],
				)}
			>
				<PanelHeader title={title} subtitle={subtitle} />
				{children}
			</DialogContent>
		</Dialog>
	);
}
