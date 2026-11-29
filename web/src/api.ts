// The only file that talks to the FastAPI service. SPEC.md ("API") is the contract.
// The server holds all game state: the client sends a session id and gets back
// only what that session has earned.

const BASE: string = import.meta.env.VITE_API_URL ?? "http://localhost:8787";

export type LocationId = "dots-diner" | "blue-lantern" | "pier-9" | "precinct";

export interface Witness {
	id: string;
	name: string;
	role: string;
	location: LocationId;
	sprite: string;
}

/** A lore card the session has earned. `npc` is who told it first. */
export interface LoreCard {
	id: string;
	type: string;
	title: string;
	header: string;
	body: string;
	quote: string;
	npc?: string;
}

export interface TurnMeta {
	step: "answer" | "retry";
	candidates: {
		id: string;
		title: string;
		kw: number | null;
		vec: number | null;
	}[];
}

export interface TurnDone {
	outcome: "answer" | "deflect" | "refuse";
	contact?: { id: string; name: string; place: string } | null;
	steps?: { retry: boolean; route: boolean };
	ms?: Record<string, number>;
	turns_left: number;
	/** The session's turn cap was reached. */
	limit?: boolean;
	/** The server could not reach the model; the line is a stand-in. */
	failed?: boolean;
}

export interface Notebook {
	cards: LoreCard[];
	turns_left: number;
	accusations_left: number;
	solved: boolean;
}

export interface Verdict {
	correct: boolean;
	accusations_left: number;
	epilogue: string | null;
}

export interface TalkHandlers {
	onMeta: (meta: TurnMeta) => void;
	onDelta: (text: string) => void;
	/** Drop the text received so far: the witness starts over. */
	onReset: () => void;
	onCitations: (cards: LoreCard[]) => void;
	onDone: (done: TurnDone) => void;
}

export type TalkFn = (
	session: string,
	npcId: string,
	question: string,
	handlers: TalkHandlers,
	signal?: AbortSignal,
) => Promise<void>;

async function request<T>(
	path: string,
	session?: string,
	body?: unknown,
): Promise<T> {
	const response = await fetch(BASE + path, {
		method: body === undefined && session ? "GET" : "POST",
		headers: {
			"Content-Type": "application/json",
			...(session ? { "X-Session-Id": session } : {}),
		},
		...(body === undefined ? {} : { body: JSON.stringify(body) }),
	});
	if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
	return response.json();
}

export const createSession = () =>
	request<{ session: string }>("/sessions").then((r) => r.session);

export const getWitnesses = async (): Promise<Witness[]> => {
	const response = await fetch(`${BASE}/npcs`);
	if (!response.ok) throw new Error(`/npcs: HTTP ${response.status}`);
	return response.json();
};

export const getNotebook = (session: string) =>
	request<Notebook>("/notebook", session);

export const accuse = (session: string, suspect: string, evidence: string[]) =>
	request<Verdict>("/accuse", session, { suspect, evidence });

/** One turn with a witness, as a stream. EventSource cannot POST, so the body is read by hand. */
export const talk: TalkFn = async (
	session,
	npcId,
	question,
	handlers,
	signal,
) => {
	const response = await fetch(`${BASE}/npcs/${npcId}/talk`, {
		method: "POST",
		headers: { "Content-Type": "application/json", "X-Session-Id": session },
		body: JSON.stringify({ question }),
		...(signal ? { signal } : {}),
	});
	if (!response.ok || !response.body)
		throw new Error(`talk: HTTP ${response.status}`);

	const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
	let buffer = "";
	for (;;) {
		const { value, done } = await reader.read();
		if (done) return;
		buffer += value;
		const blocks = buffer.split("\n\n");
		buffer = blocks.pop() ?? "";
		for (const block of blocks) {
			const event = /^event: (.*)$/m.exec(block)?.[1];
			const data = JSON.parse(/^data: (.*)$/m.exec(block)?.[1] ?? "{}");
			if (event === "meta") handlers.onMeta(data);
			else if (event === "delta") handlers.onDelta(data.text);
			else if (event === "reset") handlers.onReset();
			else if (event === "citations") handlers.onCitations(data.cards);
			else if (event === "done") handlers.onDone(data);
		}
	}
};
