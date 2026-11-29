import { NotebookIcon } from "lucide-react";
import { Button } from "../atoms/Button";
import { Kbd } from "../atoms/Kbd";
import { ActionPrompt } from "../molecules/ActionPrompt";

/**
 * What sits over the street while you walk: where you are, what you hold, and what E would do.
 * The witness buttons are for a keyboard or a screen reader, which cannot walk the canvas.
 */
export function Hud({
	location,
	prompt,
	notebookCount,
	turnsLeft,
	witnesses,
	onAct,
	onTalk,
	onAccuse,
	onNotebook,
}: {
	location: string | null;
	prompt: string | null;
	notebookCount: number;
	turnsLeft: number;
	witnesses: readonly { id: string; name: string }[];
	onAct: () => void;
	onTalk: (npcId: string) => void;
	onAccuse: () => void;
	onNotebook: () => void;
}) {
	return (
		<div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-4">
			<div className="flex items-start justify-between gap-4">
				<div className="rounded-md border border-border bg-card/90 px-3.5 py-2">
					<p className="font-heading text-xl leading-tight text-foreground">
						{location ?? "Port Ashby"}
					</p>
					<p className="font-sans text-xs text-muted-foreground tabular-nums">
						{turnsLeft} {turnsLeft === 1 ? "question" : "questions"} left
					</p>
				</div>
				<Button className="pointer-events-auto bg-card/90" onClick={onNotebook}>
					<NotebookIcon aria-hidden="true" className="size-4" />
					Notebook
					{notebookCount > 0 ? (
						<span className="rounded-sm bg-evidence px-1.5 font-document text-xs font-bold text-evidence-foreground tabular-nums">
							{notebookCount}
						</span>
					) : null}
					<Kbd>N</Kbd>
				</Button>
			</div>
			<nav
				aria-label="Witnesses"
				className="pointer-events-auto sr-only flex flex-wrap gap-2 focus-within:not-sr-only"
			>
				{witnesses.map((witness) => (
					<Button key={witness.id} onClick={() => onTalk(witness.id)}>
						Talk to {witness.name}
					</Button>
				))}
				<Button onClick={onAccuse}>Make an accusation</Button>
			</nav>
			<div className="flex min-h-10 justify-center">
				{prompt ? <ActionPrompt label={prompt} onAct={onAct} /> : null}
			</div>
		</div>
	);
}
