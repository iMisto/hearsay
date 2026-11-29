import { useSelector } from "@tanstack/react-store";
import { useEffect, useRef, useState } from "react";
import { DESK, type StreetHandle } from "../game/types";
import { useGame } from "../stores/GameContext";

/**
 * Owns the Phaser game. Returns the ref for the element the canvas goes in.
 * The street reports through callbacks and is told two things: whether it is
 * paused (a panel is open) and who is being talked to.
 */
export function useStreet(): (element: HTMLDivElement | null) => void {
	const game = useGame();
	const [element, setElement] = useState<HTMLDivElement | null>(null);
	const street = useRef<StreetHandle | null>(null);
	const witnesses = useSelector(game.store, (s) => s.witnesses);
	const panel = useSelector(game.store, (s) => s.panel);
	const paused = panel.kind !== "none";
	const talkingTo = panel.kind === "dialogue" ? panel.npc : null;
	const latest = useRef({ paused, talkingTo });
	latest.current = { paused, talkingTo };

	useEffect(() => {
		if (!element || witnesses.length === 0) return;
		let gone = false;
		// Phaser needs a window, so it is loaded in the browser only.
		void import("../game/street").then(({ mountStreet }) => {
			if (gone) return;
			street.current = mountStreet(element, witnesses, {
				onApproach: game.setNear,
				onTalk: (id) =>
					game.open(
						id === DESK ? { kind: "accuse" } : { kind: "dialogue", npc: id },
					),
				onEnter: game.setLocation,
			});
			street.current.setPaused(latest.current.paused);
			street.current.setTalkingTo(latest.current.talkingTo);
		});
		return () => {
			gone = true;
			street.current?.destroy();
			street.current = null;
		};
	}, [element, witnesses, game]);

	useEffect(() => {
		street.current?.setPaused(paused);
		street.current?.setTalkingTo(talkingTo);
	}, [paused, talkingTo]);

	return setElement;
}
