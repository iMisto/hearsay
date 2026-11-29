import { Kbd } from "../atoms/Kbd";

/** What E will do right now. It is a button, so it also works by click or tap. */
export function ActionPrompt({
	label,
	onAct,
}: {
	label: string;
	onAct: () => void;
}) {
	return (
		<button
			type="button"
			onClick={onAct}
			className="pointer-events-auto flex animate-in cursor-default items-center gap-2.5 rounded-md border border-border bg-popover px-3.5 py-2 font-sans text-sm font-medium text-popover-foreground shadow-floating transition-colors duration-(--duration-press) ease-out outline-none fade-in slide-in-from-bottom-1 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
		>
			<Kbd>E</Kbd>
			{label}
		</button>
	);
}
