import { Button } from "../atoms/Button";
import { CitationChip } from "../atoms/CitationChip";
import { ThinkingIndicator } from "../atoms/ThinkingIndicator";
import { Bubble, BubbleContent } from "../components/ui/bubble";
import { Message, MessageContent } from "../components/ui/message";
import type { Turn } from "../stores/game";

/**
 * One turn: the player's question, then what the witness said.
 * The witness speaks in the serif and in plain text; the outcome is never labelled here.
 */
export function TurnRow({
	turn,
	witnessName,
	onOpenCard,
	onRetry,
}: {
	turn: Turn;
	witnessName: string;
	onOpenCard: (cardId: string) => void;
	onRetry: (turnId: string) => void;
}) {
	return (
		<div className="flex animate-in flex-col gap-3 duration-200 ease-out fade-in slide-in-from-bottom-1">
			<Message align="end">
				<MessageContent>
					<Bubble align="end" variant="muted">
						<BubbleContent className="font-sans whitespace-pre-line">
							{turn.question}
						</BubbleContent>
					</Bubble>
				</MessageContent>
			</Message>
			<Message>
				<MessageContent>
					{turn.status === "waiting" ? (
						<ThinkingIndicator label={`${witnessName} is thinking`} />
					) : null}
					{turn.reply ? (
						<p className="font-serif text-lg leading-relaxed whitespace-pre-line text-foreground">
							{turn.reply}
						</p>
					) : null}
					{turn.failed ? (
						<div className="flex flex-wrap items-center gap-3 font-sans text-sm text-muted-foreground">
							<span role="alert">
								{turn.reply
									? "Something went wrong on the way."
									: "No answer. The line went dead."}
							</span>
							<Button onClick={() => onRetry(turn.id)}>Ask again</Button>
						</div>
					) : null}
					{turn.cited.length > 0 ? (
						<div aria-live="polite" className="flex flex-wrap gap-2">
							{turn.cited.map((card) => (
								<CitationChip
									key={card.id}
									title={card.title}
									fresh={turn.filed.includes(card.id)}
									onOpen={() => onOpenCard(card.id)}
								/>
							))}
						</div>
					) : null}
				</MessageContent>
			</Message>
		</div>
	);
}
