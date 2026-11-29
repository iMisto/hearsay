import { cn } from "cn";
import { FileTextIcon } from "lucide-react";

/** A card a reply cited. Amber, because it is something the player now holds; it opens the card in the notebook. */
export function CitationChip({
	title,
	fresh,
	onOpen,
}: {
	title: string;
	/** Filed by this reply, as opposed to already in the notebook. */
	fresh: boolean;
	onOpen: () => void;
}) {
	return (
		<button
			type="button"
			onClick={onOpen}
			aria-label={`${fresh ? "Filed" : "Already on file"}: ${title}. Open in the notebook.`}
			className={cn(
				"inline-flex max-w-full cursor-default items-center gap-1.5 rounded-sm border border-evidence/40 bg-evidence/10 px-2 py-1 text-left font-document text-xs text-evidence transition-colors duration-(--duration-press) ease-out outline-none hover:bg-evidence/20 focus-visible:ring-2 focus-visible:ring-evidence",
				fresh && "animate-in fade-in zoom-in-95 duration-300 ease-out",
			)}
		>
			<FileTextIcon aria-hidden="true" className="size-3.5 shrink-0" />
			<span className="shrink-0 font-bold">{fresh ? "Filed" : "On file"}</span>
			<span className="truncate">{title}</span>
		</button>
	);
}
