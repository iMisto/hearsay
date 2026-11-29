import { cn } from "cn";
import type { LoreCard } from "../api";

/** One filed card in the notebook's list. Renders `<li>`; the list owns the `<ul>`. */
export function NotebookEntry({
	card,
	selected,
	onSelect,
}: {
	card: LoreCard;
	selected: boolean;
	onSelect: (cardId: string) => void;
}) {
	return (
		<li>
			<button
				type="button"
				aria-current={selected ? "true" : undefined}
				onClick={() => onSelect(card.id)}
				className={cn(
					"flex w-full cursor-default flex-col gap-1 rounded-sm border-l-2 border-transparent px-3 py-2 text-left transition-colors duration-(--duration-press) ease-out outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
					selected && "border-evidence bg-muted",
				)}
			>
				<span className="font-document text-sm text-evidence">
					{card.title}
				</span>
				<span className="line-clamp-2 font-serif text-sm text-muted-foreground italic">
					{card.quote}
				</span>
			</button>
		</li>
	);
}
