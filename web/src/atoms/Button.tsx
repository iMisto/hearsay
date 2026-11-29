import { Button as Base } from "@ui-sdk/react/button";
import { cn } from "cn";
import type { ComponentProps } from "react";

const LOOK = {
	primary:
		"border-transparent bg-primary text-primary-foreground hover:bg-primary/90",
	quiet: "border-border bg-card text-foreground hover:bg-muted",
};

/** The app's one button. `primary` is the single main action on a surface; everything else is `quiet`. */
export function Button({
	variant = "quiet",
	className,
	...props
}: Omit<ComponentProps<typeof Base>, "className"> & {
	variant?: keyof typeof LOOK;
	className?: string | undefined;
}) {
	return (
		<Base
			className={cn(
				"inline-flex h-9 cursor-default items-center justify-center gap-2 rounded-md border px-3.5 font-sans text-sm font-medium whitespace-nowrap transition-[background-color,scale] duration-(--duration-press) ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-97 data-disabled:pointer-events-none data-disabled:opacity-50",
				LOOK[variant],
				className,
			)}
			{...props}
		/>
	);
}
