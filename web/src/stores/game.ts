// The game's one engine. It holds everything the client knows and is the only
// caller of src/api.ts. The server is still the authority: this is a mirror of
// what the session has been told.

import { createStore } from "@tanstack/react-store";
import type { LocationId, LoreCard, TurnDone, TurnMeta, Witness } from "../api";
import * as server from "../api";

export const MAX_QUESTION = 300;
export const EVIDENCE_SLOTS = 3;
const SESSION_KEY = "hearsay.session";

export type GameApi = Pick<
	typeof server,
	"createSession" | "getWitnesses" | "getNotebook" | "accuse" | "talk"
>;

export interface Turn {
	id: string;
	question: string;
	reply: string;
	status: "waiting" | "streaming" | "done";
	outcome?: TurnDone["outcome"];
	/** Cards this reply cited. */
	cited: LoreCard[];
	/** Ids among `cited` that were new to the notebook. */
	filed: string[];
	/** The turn did not complete: the server or the network failed. */
	failed?: boolean;
}

export type Panel =
	| { kind: "none" }
	| { kind: "dialogue"; npc: string }
	| { kind: "notebook"; card: string | null }
	| { kind: "accuse" };

export interface GameState {
	phase: "intro" | "starting" | "error" | "playing";
	session: string | null;
	witnesses: Witness[];
	threads: Record<string, Turn[]>;
	drafts: Record<string, string>;
	notebook: LoreCard[];
	turnsLeft: number;
	panel: Panel;
	/** The witness (or the desk) within reach on the street. */
	near: string | null;
	location: LocationId | null;
	/** What the inspector shows: the last turn's retrieval and outcome. */
	lastTurn: { npc: string; meta: TurnMeta[]; done: TurnDone | null } | null;
	accusation: {
		suspect: string | null;
		evidence: string[];
		status: "idle" | "sending" | "wrong" | "error";
		left: number;
		epilogue: string | null;
	};
}

const initial: GameState = {
	phase: "intro",
	session: null,
	witnesses: [],
	threads: {},
	drafts: {},
	notebook: [],
	turnsLeft: 40,
	panel: { kind: "none" },
	near: null,
	location: null,
	lastTurn: null,
	accusation: {
		suspect: null,
		evidence: [],
		status: "idle",
		left: 3,
		epilogue: null,
	},
};

export function createGame(api: GameApi = server) {
	const store = createStore<GameState>(initial);
	const set = (
		patch: Partial<GameState> | ((s: GameState) => Partial<GameState>),
	) =>
		store.setState((s) => ({
			...s,
			...(typeof patch === "function" ? patch(s) : patch),
		}));
	const setTurn = (npc: string, id: string, change: (t: Turn) => Turn) =>
		set((s) => ({
			threads: {
				...s.threads,
				[npc]: (s.threads[npc] ?? []).map((t) => (t.id === id ? change(t) : t)),
			},
		}));
	const isBusy = (npc: string) =>
		(store.state.threads[npc] ?? []).some((t) => t.status !== "done");

	/** Open a session, or pick up the one this tab already had. */
	async function start() {
		set({ phase: "starting" });
		try {
			const witnesses = await api.getWitnesses();
			const kept = sessionStorage.getItem(SESSION_KEY);
			const restored = kept
				? await api.getNotebook(kept).catch(() => null)
				: null;
			const session = restored && kept ? kept : await api.createSession();
			sessionStorage.setItem(SESSION_KEY, session);
			set((s) => ({
				phase: "playing",
				session,
				witnesses,
				notebook: restored?.cards ?? [],
				turnsLeft: restored?.turns_left ?? s.turnsLeft,
				accusation: {
					...s.accusation,
					left: restored?.accusations_left ?? s.accusation.left,
				},
			}));
		} catch {
			set({ phase: "error" });
		}
	}

	async function ask(npc: string, text: string) {
		const question = text.trim().slice(0, MAX_QUESTION);
		const { session, turnsLeft } = store.state;
		if (!session || !question || isBusy(npc) || turnsLeft <= 0) return;

		const id = crypto.randomUUID();
		const turn: Turn = {
			id,
			question,
			reply: "",
			status: "waiting",
			cited: [],
			filed: [],
		};
		set((s) => ({
			threads: { ...s.threads, [npc]: [...(s.threads[npc] ?? []), turn] },
			drafts: { ...s.drafts, [npc]: "" },
			lastTurn: { npc, meta: [], done: null },
		}));
		try {
			await api.talk(session, npc, question, {
				onMeta: (meta) =>
					set((s) => ({
						lastTurn: s.lastTurn && {
							...s.lastTurn,
							meta: [...s.lastTurn.meta, meta],
						},
					})),
				onDelta: (piece) =>
					setTurn(npc, id, (t) => ({
						...t,
						reply: t.reply + piece,
						status: "streaming",
					})),
				onReset: () =>
					setTurn(npc, id, (t) => ({ ...t, reply: "", status: "waiting" })),
				onCitations: (cards) => {
					const held = new Set(store.state.notebook.map((c) => c.id));
					const fresh = cards.filter((c) => !held.has(c.id));
					set((s) => ({
						notebook: [...s.notebook, ...fresh.map((c) => ({ ...c, npc }))],
					}));
					setTurn(npc, id, (t) => ({
						...t,
						cited: cards,
						filed: fresh.map((c) => c.id),
					}));
				},
				onDone: (done) => {
					setTurn(npc, id, (t) => ({
						...t,
						status: "done",
						outcome: done.outcome,
						...(done.failed ? { failed: true } : {}),
					}));
					set((s) => ({
						turnsLeft: done.turns_left,
						lastTurn: s.lastTurn && { ...s.lastTurn, done },
					}));
				},
			});
		} catch {
			// Nothing came back: the line is dead, not a refusal.
		}
		// A stream that ended without `done` is a failed turn too.
		setTurn(npc, id, (t) =>
			t.status === "done" ? t : { ...t, status: "done", failed: true },
		);
	}

	/** Ask a failed turn's question again, in its place. */
	function retry(npc: string, id: string) {
		const failed = (store.state.threads[npc] ?? []).find((t) => t.id === id);
		if (!failed?.failed) return;
		set((s) => ({
			threads: {
				...s.threads,
				[npc]: (s.threads[npc] ?? []).filter((t) => t.id !== id),
			},
		}));
		void ask(npc, failed.question);
	}

	async function accuse() {
		const { session, accusation } = store.state;
		if (!session || !accusation.suspect || accusation.evidence.length === 0)
			return;
		const patch = (change: Partial<GameState["accusation"]>) =>
			set((s) => ({ accusation: { ...s.accusation, ...change } }));
		patch({ status: "sending" });
		try {
			const verdict = await api.accuse(
				session,
				accusation.suspect,
				accusation.evidence,
			);
			patch({
				status: verdict.correct ? "idle" : "wrong",
				left: verdict.accusations_left,
				epilogue: verdict.epilogue,
			});
		} catch {
			patch({ status: "error" });
		}
	}

	return {
		store,
		start,
		ask,
		retry,
		accuse,
		setDraft: (npc: string, text: string) =>
			set((s) => ({
				drafts: { ...s.drafts, [npc]: text.slice(0, MAX_QUESTION) },
			})),
		open: (panel: Panel) => set({ panel }),
		close: () => set({ panel: { kind: "none" } }),
		setNear: (near: string | null) => set({ near }),
		setLocation: (location: LocationId) => set({ location }),
		setSuspect: (suspect: string) =>
			set((s) => ({
				accusation: { ...s.accusation, suspect, status: "idle" },
			})),
		/** Attach or detach a card. A fourth card is ignored. */
		toggleEvidence: (card: string) =>
			set((s) => {
				const has = s.accusation.evidence.includes(card);
				if (!has && s.accusation.evidence.length >= EVIDENCE_SLOTS) return {};
				const evidence = has
					? s.accusation.evidence.filter((c) => c !== card)
					: [...s.accusation.evidence, card];
				return { accusation: { ...s.accusation, evidence, status: "idle" } };
			}),
	};
}

export type Game = ReturnType<typeof createGame>;
