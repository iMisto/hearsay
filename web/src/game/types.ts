// The contract between the street (Phaser, in this folder) and the React app.
// Nothing in src/game imports React, reads a store or fetches.

import type { LocationId } from "../api";

/** The precinct front desk, where an accusation is made. It is approached and used like a witness. */
export const DESK = "desk";

export interface StreetWitness {
	id: string;
	name: string;
	location: LocationId;
}

export interface StreetCallbacks {
	/** The player came within reach of a witness or the desk, or left (null). */
	onApproach: (id: string | null) => void;
	/** The player pressed E (or clicked) while in reach of `id`. */
	onTalk: (id: string) => void;
	/** The player walked into a location's part of the block. */
	onEnter: (location: LocationId) => void;
}

export interface StreetHandle {
	/** Paused: nobody moves and the scene takes no keys, so typing "e" types a letter. */
	setPaused: (paused: boolean) => void;
	/** The witness in conversation gets a highlight; null clears it. */
	setTalkingTo: (id: string | null) => void;
	destroy: () => void;
}

export type MountStreet = (
	parent: HTMLElement,
	witnesses: StreetWitness[],
	callbacks: StreetCallbacks,
) => StreetHandle;
