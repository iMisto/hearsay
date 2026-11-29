import type { LoreCard } from "../api";
import { NotebookEntry } from "../molecules/NotebookEntry";

export interface NotebookGroup {
	/** The witness who told these cards. */
	id: string;
	name: string;
	place: string;
	cards: readonly LoreCard[];
}

/** The notebook's entries, grouped by who told them. Renders nothing when empty; the screen says why. */
export function NotebookList({
	groups,
	selectedId,
	onSelect,
}: {
	groups: readonly NotebookGroup[];
	selectedId: string | null;
	onSelect: (cardId: string) => void;
}) {
	return (
		<nav aria-label="Filed cards" className="flex flex-col gap-5">
			{groups.map((group) => (
				<section key={group.id}>
					<h3 className="px-3 font-sans text-xs font-medium tracking-wide text-muted-foreground uppercase">
						{group.name}
						<span className="font-normal normal-case"> at {group.place}</span>
					</h3>
					<ul className="mt-1.5 flex flex-col gap-0.5">
						{group.cards.map((card) => (
							<NotebookEntry
								key={card.id}
								card={card}
								selected={card.id === selectedId}
								onSelect={onSelect}
							/>
						))}
					</ul>
				</section>
			))}
		</nav>
	);
}
