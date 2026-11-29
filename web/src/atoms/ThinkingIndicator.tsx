import { LinearDots } from "loading-dev";

/** A witness thinking it over. Shown alone where the reply will appear, and gone once text arrives. */
export function ThinkingIndicator({ label }: { label: string }) {
	return (
		<output
			aria-label={label}
			className="inline-flex h-7 items-center text-muted-foreground"
		>
			<LinearDots size={20} color="currentColor" />
		</output>
	);
}
