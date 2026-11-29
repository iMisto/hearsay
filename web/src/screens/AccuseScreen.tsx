import { cn } from "cn";
import { Button } from "../atoms/Button";
import { Spinner } from "../atoms/Spinner";
import type { AccuseScreenModel } from "../hooks/useAccuseScreen";
import { Panel } from "../organisms/Panel";

const CHOICE =
	"flex cursor-default items-start gap-3 rounded-md border border-border px-3 py-2 transition-colors duration-(--duration-press) ease-out hover:bg-muted has-checked:border-primary has-checked:bg-primary/10 has-focus-visible:ring-2 has-focus-visible:ring-ring has-disabled:opacity-50";

/** Name one suspect and attach up to three notebook entries. The verdict comes back from the server. */
export function AccuseScreen({
	open,
	suspects,
	cards,
	suspect,
	evidence,
	slots,
	status,
	left,
	epilogue,
	onSuspect,
	onToggleEvidence,
	onSubmit,
	onClose,
}: AccuseScreenModel) {
	const accused = suspects.find((s) => s.id === suspect);
	const closed = epilogue !== null || left <= 0;
	return (
		<Panel
			open={open}
			onClose={onClose}
			title={epilogue ? "Case closed" : "Make an accusation"}
			subtitle={
				closed
					? undefined
					: `Det. Malloy will hear ${left} more ${left === 1 ? "name" : "names"} from you.`
			}
			placement="compact"
		>
			{epilogue ? (
				<div className="flex flex-col gap-5 overflow-y-auto p-5">
					<p className="font-serif text-lg leading-relaxed text-pretty whitespace-pre-line">
						{epilogue}
					</p>
					<Button className="self-start" onClick={onClose}>
						Back to the street
					</Button>
				</div>
			) : left <= 0 ? (
				<p className="p-5 font-serif text-lg leading-relaxed text-pretty">
					Malloy has heard enough names from you. The Halvorsen file goes back
					in the drawer, and the case stays open.
				</p>
			) : (
				<form
					className="flex min-h-0 flex-col"
					onSubmit={(event) => {
						event.preventDefault();
						onSubmit();
					}}
				>
					<div className="flex min-h-0 flex-col gap-6 overflow-y-auto p-5">
						<fieldset className="flex flex-col gap-2">
							<legend className="mb-2 font-sans text-sm font-medium">
								Who made Walter Halvorsen disappear?
							</legend>
							<div className="grid gap-2 sm:grid-cols-2">
								{suspects.map((s) => (
									<label key={s.id} className={CHOICE}>
										<input
											type="radio"
											name="suspect"
											className="mt-1 accent-primary outline-none"
											checked={suspect === s.id}
											onChange={() => onSuspect(s.id)}
										/>
										<span className="min-w-0">
											<span className="block font-sans text-sm font-medium">
												{s.name}
											</span>
											<span className="block truncate font-sans text-xs text-muted-foreground">
												{s.role}
											</span>
										</span>
									</label>
								))}
							</div>
						</fieldset>
						<fieldset className="flex flex-col gap-2">
							<legend className="mb-2 flex w-full items-baseline justify-between font-sans text-sm font-medium">
								Your evidence
								<span className="font-normal text-muted-foreground tabular-nums">
									{evidence.length} of {slots} attached
								</span>
							</legend>
							{cards.length === 0 ? (
								<p className="font-sans text-sm text-muted-foreground">
									You have nothing on file. Talk to the witnesses first.
								</p>
							) : (
								cards.map((card) => {
									const attached = evidence.includes(card.id);
									return (
										<label
											key={card.id}
											className={cn(
												CHOICE,
												"has-checked:border-evidence has-checked:bg-evidence/10",
											)}
										>
											<input
												type="checkbox"
												className="mt-1 accent-evidence outline-none"
												checked={attached}
												disabled={!attached && evidence.length >= slots}
												onChange={() => onToggleEvidence(card.id)}
											/>
											<span className="min-w-0">
												<span className="block font-document text-sm">
													{card.title}
												</span>
												<span className="line-clamp-1 font-serif text-sm text-muted-foreground italic">
													{card.quote}
												</span>
											</span>
										</label>
									);
								})
							)}
						</fieldset>
					</div>
					<div className="flex flex-wrap items-center gap-3 border-t border-border p-4">
						<Button
							type="submit"
							variant="primary"
							disabled={
								!accused || evidence.length === 0 || status === "sending"
							}
						>
							{status === "sending" ? <Spinner /> : null}
							{accused ? `Accuse ${accused.name}` : "Accuse"}
						</Button>
						{status === "wrong" ? (
							<p role="alert" className="font-sans text-sm text-destructive">
								Malloy is not convinced. It does not hold up.
							</p>
						) : null}
						{status === "error" ? (
							<p role="alert" className="font-sans text-sm text-destructive">
								The desk did not answer. Try again.
							</p>
						) : null}
					</div>
				</form>
			)}
		</Panel>
	);
}
