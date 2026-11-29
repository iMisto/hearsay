import type { LoreCard } from "../api";

/** A lore card as the typed document it is: paper, typewriter face, the source line above the title. */
export function CardSheet({
	card,
	toldBy,
}: {
	card: LoreCard;
	toldBy?: string | undefined;
}) {
	// The header line ends with the title for most card types; say it once.
	const source = card.header.endsWith(`: ${card.title}`)
		? card.header.slice(0, -card.title.length - 2)
		: card.header;
	return (
		<article className="rounded-sm bg-paper p-5 font-document text-paper-foreground shadow-raised">
			<p className="text-xs tracking-wide text-paper-muted uppercase">
				{source}
			</p>
			<h3 className="mt-2 font-document text-base font-bold tracking-normal">
				{card.title}
			</h3>
			<p className="mt-3 text-sm leading-relaxed whitespace-pre-line">
				{card.body}
			</p>
			{toldBy ? (
				<p className="mt-4 border-t border-paper-muted/30 pt-3 text-xs text-paper-muted">
					Told by {toldBy}
				</p>
			) : null}
		</article>
	);
}
