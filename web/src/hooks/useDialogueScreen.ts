import { useSelector } from "@tanstack/react-store";
import type { Witness } from "../api";
import { useGame } from "../stores/GameContext";
import { MAX_QUESTION, type Turn } from "../stores/game";

/** Everything `DialogueScreen` renders. `witness` is null while the dialogue is closed. */
export interface DialogueScreenModel {
	witness: Witness | null;
	turns: readonly Turn[];
	/** A reply is on its way. */
	busy: boolean;
	draft: string;
	turnsLeft: number;
	maxLength: number;
	onDraft: (text: string) => void;
	onSend: () => void;
	onRetry: (turnId: string) => void;
	onOpenCard: (cardId: string) => void;
	onClose: () => void;
}

const NO_TURNS: readonly Turn[] = [];

export function useDialogueScreen(): DialogueScreenModel {
	const game = useGame();
	const npc = useSelector(game.store, (s) =>
		s.panel.kind === "dialogue" ? s.panel.npc : null,
	);
	const witness = useSelector(
		game.store,
		(s) => s.witnesses.find((w) => w.id === npc) ?? null,
	);
	const turns = useSelector(game.store, (s) =>
		npc ? (s.threads[npc] ?? NO_TURNS) : NO_TURNS,
	);
	const draft = useSelector(game.store, (s) =>
		npc ? (s.drafts[npc] ?? "") : "",
	);
	const turnsLeft = useSelector(game.store, (s) => s.turnsLeft);

	return {
		witness,
		turns,
		busy: turns.some((t) => t.status !== "done"),
		draft,
		turnsLeft,
		maxLength: MAX_QUESTION,
		onDraft: (text) => npc && game.setDraft(npc, text),
		onSend: () => npc && void game.ask(npc, draft),
		onRetry: (turnId) => npc && game.retry(npc, turnId),
		onOpenCard: (card) => game.open({ kind: "notebook", card }),
		onClose: game.close,
	};
}
