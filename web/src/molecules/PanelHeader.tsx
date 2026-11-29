import {
	DialogClose,
	DialogDescription,
	DialogTitle,
} from "@ui-sdk/react/dialog";
import { XIcon } from "lucide-react";
import { Kbd } from "../atoms/Kbd";

/** The top of every panel: what it is, one line of context, and the way out. Lives inside a `Panel`. */
export function PanelHeader({
	title,
	subtitle,
}: {
	title: string;
	subtitle?: string | undefined;
}) {
	return (
		<header className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
			<div className="min-w-0">
				<DialogTitle className="m-0 truncate font-heading text-2xl leading-tight font-medium tracking-tight text-foreground">
					{title}
				</DialogTitle>
				{subtitle ? (
					<DialogDescription className="m-0 mt-0.5 truncate font-sans text-sm text-muted-foreground">
						{subtitle}
					</DialogDescription>
				) : null}
			</div>
			<DialogClose
				aria-label="Close"
				className="flex h-8 shrink-0 cursor-default items-center gap-2 rounded-md border border-transparent bg-transparent px-2 text-muted-foreground transition-colors duration-(--duration-press) ease-out outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
			>
				<Kbd>Esc</Kbd>
				<XIcon aria-hidden="true" className="size-4" />
			</DialogClose>
		</header>
	);
}
