import { useSelector } from "@tanstack/react-store";
import type { LoreCard } from "../api";
import type { NotebookGroup } from "../organisms/NotebookList";
import { PLACES } from "../places";
import { useGame } from "../stores/GameContext";

/** Everything `NotebookScreen` renders. */
export interface NotebookScreenModel {
	open: boolean;
	groups: readonly NotebookGroup[];
	selected: LoreCard | null;
	selectedToldBy: string | undefined;
	onSelect: (cardId: string) => void;
	onClose: () => void;
}

export function useNotebookScreen(): NotebookScreenModel {
	const game = useGame();
	const panel = useSelector(game.store, (s) => s.panel);
	const cards = useSelector(game.store, (s) => s.notebook);
	const witnesses = useSelector(game.store, (s) => s.witnesses);

	const groups = witnesses
		.map((w) => ({
			id: w.id,
			name: w.name,
			place: PLACES[w.location],
			cards: cards.filter((c) => c.npc === w.id),
		}))
		.filter((g) => g.cards.length > 0);
	const wanted = panel.kind === "notebook" ? panel.card : null;
	// With nothing picked, open on the newest card.
	const selected = cards.find((c) => c.id === wanted) ?? cards.at(-1) ?? null;

	return {
		open: panel.kind === "notebook",
		groups,
		selected,
		selectedToldBy: witnesses.find((w) => w.id === selected?.npc)?.name,
		onSelect: (card) => game.open({ kind: "notebook", card }),
		onClose: game.close,
	};
}
