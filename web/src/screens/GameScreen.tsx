import type { GameScreenModel } from "../hooks/useGameScreen";
import { IntroCard } from "../molecules/IntroCard";
import { Hud } from "../organisms/Hud";
import { Street } from "../organisms/Street";
import { AccuseScreen } from "./AccuseScreen";
import { DialogueScreen } from "./DialogueScreen";
import { NotebookScreen } from "./NotebookScreen";

/** The whole game: the street, what sits over it, and whichever panel is open. */
export function GameScreen({
	phase,
	canvasRef,
	hud,
	onStart,
	dialogue,
	notebook,
	accuse,
}: GameScreenModel) {
	return (
		<main className="relative h-dvh w-full overflow-hidden bg-background">
			{phase === "playing" ? (
				<>
					<Street canvasRef={canvasRef} />
					<Hud {...hud} />
				</>
			) : (
				<div className="flex h-full items-center justify-center">
					<IntroCard phase={phase} onStart={onStart} />
				</div>
			)}
			<DialogueScreen {...dialogue} />
			<NotebookScreen {...notebook} />
			<AccuseScreen {...accuse} />
		</main>
	);
}
