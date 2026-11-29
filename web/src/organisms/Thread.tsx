import {
	MessageScroller,
	MessageScrollerButton,
	MessageScrollerContent,
	MessageScrollerItem,
	MessageScrollerProvider,
	MessageScrollerViewport,
} from "../components/ui/message-scroller";
import { TurnRow } from "../molecules/TurnRow";
import type { Turn } from "../stores/game";

/** The conversation with one witness. It follows the reply as it grows, unless the reader has scrolled away. */
export function Thread({
	turns,
	witnessName,
	onOpenCard,
	onRetry,
}: {
	turns: readonly Turn[];
	witnessName: string;
	onOpenCard: (cardId: string) => void;
	onRetry: (turnId: string) => void;
}) {
	return (
		<MessageScrollerProvider autoScroll>
			<MessageScroller className="min-h-0 flex-1">
				<MessageScrollerViewport>
					<MessageScrollerContent className="px-5 py-4">
						{turns.map((turn) => (
							<MessageScrollerItem
								key={turn.id}
								messageId={turn.id}
								scrollAnchor
							>
								<TurnRow
									turn={turn}
									witnessName={witnessName}
									onOpenCard={onOpenCard}
									onRetry={onRetry}
								/>
							</MessageScrollerItem>
						))}
					</MessageScrollerContent>
				</MessageScrollerViewport>
				<MessageScrollerButton />
			</MessageScroller>
		</MessageScrollerProvider>
	);
}
