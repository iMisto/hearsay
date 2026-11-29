import type { DialogueScreenModel } from "../hooks/useDialogueScreen";
import { Composer } from "../molecules/Composer";
import { Panel } from "../organisms/Panel";
import { Thread } from "../organisms/Thread";

/** A conversation with one witness, as a function of its model. */
export function DialogueScreen({
	witness,
	turns,
	busy,
	draft,
	turnsLeft,
	maxLength,
	onDraft,
	onSend,
	onRetry,
	onOpenCard,
	onClose,
}: DialogueScreenModel) {
	const firstName = witness?.name.replace(/^Det\. /, "").split(" ")[0] ?? "";
	return (
		<Panel
			open={witness !== null}
			onClose={onClose}
			title={witness?.name ?? ""}
			subtitle={witness?.role}
			placement="bottom"
			initialFocus="#question"
		>
			{turns.length === 0 ? (
				<p className="flex flex-1 items-center justify-center px-8 text-center font-serif text-lg text-pretty text-muted-foreground">
					Ask {firstName} what you want to know. Anything said on the record is
					filed in your notebook.
				</p>
			) : (
				<Thread
					turns={turns}
					witnessName={witness?.name ?? ""}
					onOpenCard={onOpenCard}
					onRetry={onRetry}
				/>
			)}
			<Composer
				value={draft}
				onChange={onDraft}
				onSend={onSend}
				canSend={!busy}
				locked={turnsLeft <= 0}
				maxLength={maxLength}
				placeholder={`Ask ${firstName} a question`}
				note={
					turnsLeft <= 0
						? "No questions left. Make your accusation at the precinct."
						: `${turnsLeft} ${turnsLeft === 1 ? "question" : "questions"} left`
				}
			/>
		</Panel>
	);
}
