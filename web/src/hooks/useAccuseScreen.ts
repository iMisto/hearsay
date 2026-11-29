import { useSelector } from "@tanstack/react-store";
import type { LoreCard, Witness } from "../api";
import { useGame } from "../stores/GameContext";
import { EVIDENCE_SLOTS, type GameState } from "../stores/game";

/** Everything `AccuseScreen` renders. */
export interface AccuseScreenModel {
	open: boolean;
	suspects: readonly Witness[];
	cards: readonly LoreCard[];
	suspect: string | null;
	evidence: readonly string[];
	slots: number;
	status: GameState["accusation"]["status"];
	/** Accusations the session may still make. */
	left: number;
	/** Set once the case is solved. */
	epilogue: string | null;
	onSuspect: (npcId: string) => void;
	onToggleEvidence: (cardId: string) => void;
	onSubmit: () => void;
	onClose: () => void;
}

export function useAccuseScreen(): AccuseScreenModel {
	const game = useGame();
	const open = useSelector(game.store, (s) => s.panel.kind === "accuse");
	const suspects = useSelector(game.store, (s) => s.witnesses);
	const cards = useSelector(game.store, (s) => s.notebook);
	const accusation = useSelector(game.store, (s) => s.accusation);

	return {
		open,
		suspects,
		cards,
		suspect: accusation.suspect,
		evidence: accusation.evidence,
		slots: EVIDENCE_SLOTS,
		status: accusation.status,
		left: accusation.left,
		epilogue: accusation.epilogue,
		onSuspect: game.setSuspect,
		onToggleEvidence: game.toggleEvidence,
		onSubmit: () => void game.accuse(),
		onClose: game.close,
	};
}
