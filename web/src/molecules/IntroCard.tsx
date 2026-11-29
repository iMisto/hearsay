import { Button } from "../atoms/Button";
import { Kbd } from "../atoms/Kbd";
import { Spinner } from "../atoms/Spinner";

/** The first thing a player sees: the case in four sentences, the keys, and one button. */
export function IntroCard({
	phase,
	onStart,
}: {
	phase: "intro" | "starting" | "error";
	onStart: () => void;
}) {
	return (
		<section className="flex w-[min(34rem,calc(100%-2rem))] flex-col gap-6 rounded-lg border border-border bg-card p-8 shadow-floating">
			<div>
				<p className="font-sans text-xs font-medium tracking-widest text-muted-foreground uppercase">
					Port Ashby, October 1947
				</p>
				<h1 className="mt-1 text-5xl">Hearsay</h1>
			</div>
			<p className="font-serif text-lg leading-relaxed text-pretty text-foreground">
				Walter Halvorsen kept the books at Pier 9. On Tuesday night he walked
				out of a bar and has not been seen since. His sister Ida has hired you
				to find out who made him disappear. She is waiting at Dot's Diner.
			</p>
			<ul className="flex flex-col gap-2 font-sans text-sm text-muted-foreground">
				<li className="flex items-center gap-2">
					<Kbd>W</Kbd>
					<Kbd>A</Kbd>
					<Kbd>S</Kbd>
					<Kbd>D</Kbd>
					<span>Walk the block</span>
				</li>
				<li className="flex items-center gap-2">
					<Kbd>E</Kbd>
					<span>
						Talk to a witness. What they tell you on the record is filed.
					</span>
				</li>
				<li className="flex items-center gap-2">
					<Kbd>N</Kbd>
					<span>Open your notebook</span>
				</li>
				<li>When you know who did it, go to the desk at the 9th Precinct.</li>
			</ul>
			{phase === "error" ? (
				<p role="alert" className="font-sans text-sm text-destructive">
					The game server did not answer. Check that it is running, then try
					again.
				</p>
			) : null}
			<Button
				variant="primary"
				className="h-11 self-start px-5 text-base"
				disabled={phase === "starting"}
				onClick={onStart}
			>
				{phase === "starting" ? <Spinner /> : null}
				{phase === "error" ? "Try again" : "Take the case"}
			</Button>
		</section>
	);
}
