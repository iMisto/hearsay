import { CardSheet } from "../atoms/CardSheet";
import type { NotebookScreenModel } from "../hooks/useNotebookScreen";
import { NotebookList } from "../organisms/NotebookList";
import { Panel } from "../organisms/Panel";

/** Everything the player has been told on the record, grouped by who said it. */
export function NotebookScreen({
	open,
	groups,
	selected,
	selectedToldBy,
	onSelect,
	onClose,
}: NotebookScreenModel) {
	const count = groups.reduce((n, group) => n + group.cards.length, 0);
	return (
		<Panel
			open={open}
			onClose={onClose}
			title="Notebook"
			subtitle={
				count === 0
					? "Nothing on file"
					: `${count} ${count === 1 ? "card" : "cards"} on file`
			}
			placement="center"
		>
			{count === 0 ? (
				<p className="flex flex-1 items-center justify-center px-8 text-center font-serif text-lg text-pretty text-muted-foreground">
					Nothing on file yet. When a witness tells you something on the record,
					the card is filed here.
				</p>
			) : (
				<div className="grid min-h-0 flex-1 grid-rows-[minmax(0,2fr)_minmax(0,3fr)] md:grid-cols-[19rem_minmax(0,1fr)] md:grid-rows-1">
					<div className="overflow-y-auto border-b border-border p-3 md:border-r md:border-b-0">
						<NotebookList
							groups={groups}
							selectedId={selected?.id ?? null}
							onSelect={onSelect}
						/>
					</div>
					<div className="overflow-y-auto bg-background p-5">
						{selected ? (
							<CardSheet card={selected} toldBy={selectedToldBy} />
						) : (
							<p className="font-sans text-sm text-muted-foreground">
								Pick an entry to read the card.
							</p>
						)}
					</div>
				</div>
			)}
		</Panel>
	);
}
