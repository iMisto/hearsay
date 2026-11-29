import { useHotkey } from "@tanstack/react-hotkeys";
import { useSelector } from "@tanstack/react-store";
import { DESK } from "../game/types";
import { PLACE_TITLES } from "../places";
import { useGame } from "../stores/GameContext";
import type { GameState, Panel } from "../stores/game";
import { type AccuseScreenModel, useAccuseScreen } from "./useAccuseScreen";
import {
	type DialogueScreenModel,
	useDialogueScreen,
} from "./useDialogueScreen";
import {
	type NotebookScreenModel,
	useNotebookScreen,
} from "./useNotebookScreen";
import { useStreet } from "./useStreet";

/** Everything `GameScreen` renders: the street, the HUD, and the three panels' models. */
export interface GameScreenModel {
	phase: GameState["phase"];
	canvasRef: (element: HTMLDivElement | null) => void;
	hud: {
		location: string | null;
		/** What E would do now, or null when nobody is in reach. */
		prompt: string | null;
		notebookCount: number;
		turnsLeft: number;
		witnesses: readonly { id: string; name: string }[];
		onAct: () => void;
		onTalk: (npcId: string) => void;
		onAccuse: () => void;
		onNotebook: () => void;
	};
	onStart: () => void;
	dialogue: DialogueScreenModel;
	notebook: NotebookScreenModel;
	accuse: AccuseScreenModel;
}

const target = (id: string): Panel =>
	id === DESK ? { kind: "accuse" } : { kind: "dialogue", npc: id };

export function useGameScreen(): GameScreenModel {
	const game = useGame();
	const phase = useSelector(game.store, (s) => s.phase);
	const location = useSelector(game.store, (s) => s.location);
	const near = useSelector(game.store, (s) => s.near);
	const witnesses = useSelector(game.store, (s) => s.witnesses);
	const notebookCount = useSelector(game.store, (s) => s.notebook.length);
	const turnsLeft = useSelector(game.store, (s) => s.turnsLeft);
	const walking = useSelector(
		game.store,
		(s) => s.phase === "playing" && s.panel.kind === "none",
	);

	const onNotebook = () => game.open({ kind: "notebook", card: null });
	// Only while walking: in a panel, "n" is a letter.
	useHotkey("N", onNotebook, { enabled: walking });

	const nearName = witnesses.find((w) => w.id === near)?.name;
	return {
		phase,
		canvasRef: useStreet(),
		hud: {
			location: location ? PLACE_TITLES[location] : null,
			prompt:
				near === DESK
					? "Make an accusation"
					: nearName
						? `Talk to ${nearName}`
						: null,
			notebookCount,
			turnsLeft,
			witnesses,
			onAct: () => near && game.open(target(near)),
			onTalk: (id) => game.open(target(id)),
			onAccuse: () => game.open({ kind: "accuse" }),
			onNotebook,
		},
		onStart: () => void game.start(),
		dialogue: useDialogueScreen(),
		notebook: useNotebookScreen(),
		accuse: useAccuseScreen(),
	};
}
