// Story data. Card text is copied from background cards any player can be told;
// never from CASE.md, case.yaml or lore/truth (they are encrypted for a reason).

import type { LoreCard, TalkFn, Witness } from "../src/api";
import type { GameApi, Turn } from "../src/stores/game";

export const witnesses: Witness[] = [
	{
		id: "ida",
		name: "Ida Halvorsen",
		role: "Walter's sister, your client",
		location: "dots-diner",
		sprite: "ida",
	},
	{
		id: "rosie",
		name: "Rosie Kane",
		role: "Bartender, the Blue Lantern",
		location: "blue-lantern",
		sprite: "rosie",
	},
	{
		id: "vince",
		name: "Vince Moretti",
		role: "Owner, the Blue Lantern",
		location: "blue-lantern",
		sprite: "vince",
	},
	{
		id: "eddie",
		name: "Eddie Pruitt",
		role: "Newsboy, Front and Marsh",
		location: "dots-diner",
		sprite: "eddie",
	},
	{
		id: "gus",
		name: "Gus Lindqvist",
		role: "Tally clerk, Pier 9",
		location: "pier-9",
		sprite: "gus",
	},
	{
		id: "malloy",
		name: "Det. Frank Malloy",
		role: "Detective, 9th Precinct",
		location: "precinct",
		sprite: "malloy",
	},
];
// biome-ignore lint/style/noNonNullAssertion: the list above is fixed
export const rosie = witnesses[1]!;

export const fogCard: LoreCard = {
	id: "courier-1947-10-15-fog",
	type: "clipping",
	title: "Fog stops the ferry",
	header:
		"Clipping, Port Ashby Courier, Wednesday 15 October 1947: Fog stops the ferry",
	body: "Tuesday night's fog, the heaviest of the autumn, stopped the Carroway ferry after its 8:40 crossing. Tugs and lighters worked on by whistle. The Weather Bureau expects clearer nights by Friday.",
	quote:
		"Tuesday night's fog, the heaviest of the autumn, stopped the Carroway ferry after its 8:40 crossing.",
	npc: "eddie",
};

export const blotterCard: LoreCard = {
	id: "blotter-4171",
	type: "police_report",
	title: "Blotter entry 4171, Ptl. Tully",
	header:
		"Police blotter, 9th Precinct, Thursday 10 July 1947, entry 4171, Ptl. Tully",
	body: "Front Street beat. Drunk and disorderly outside the Anchor Tavern at closing. One seaman held overnight.",
	quote: "One seaman held overnight.",
	npc: "malloy",
};

export const anchorCard: LoreCard = {
	id: "rumor-anchor-rough",
	type: "rumor",
	title: "The Anchor Tavern",
	header: "Rumor: The Anchor Tavern",
	body: "The Anchor is where the seamen drink and fight. Longshoremen who want a quiet glass go to the Blue Lantern.",
	quote: "Longshoremen who want a quiet glass go to the Blue Lantern.",
	npc: "rosie",
};

export const boothCard: LoreCard = {
	id: "rumor-back-booth",
	type: "rumor",
	title: "The back booth",
	header: "Rumor: The back booth",
	body: "The back booth at the Blue Lantern is the owner's. Nobody sits there without being asked.",
	quote: "Nobody sits there without being asked.",
	npc: "rosie",
};

export const notebook: LoreCard[] = [
	anchorCard,
	boothCard,
	fogCard,
	blotterCard,
];

const base = { cited: [], filed: [], status: "done" } satisfies Partial<Turn>;

export const smallTalkTurn: Turn = {
	...base,
	id: "t1",
	question: "Evening. Quiet night?",
	reply: "Quiet enough, hon. Pull up a stool.",
	outcome: "refuse",
};
export const answerTurn: Turn = {
	...base,
	id: "t2",
	question: "Where do the longshoremen drink?",
	reply:
		"The seamen take their fights to the Anchor, hon. A longshoreman who wants a quiet glass comes here.",
	outcome: "answer",
	cited: [anchorCard],
	filed: [anchorCard.id],
};
export const twoCardTurn: Turn = {
	...base,
	id: "t3",
	question: "Who sits in the back booth?",
	reply:
		"That one's the owner's. Nobody sits there without being asked. The rough trade stays down at the Anchor anyhow.",
	outcome: "answer",
	cited: [boothCard, anchorCard],
	filed: [boothCard.id],
};
export const deflectTurn: Turn = {
	...base,
	id: "t4",
	question: "What did the paper say about the fog?",
	reply:
		"Couldn't tell you, hon. Eddie Pruitt sells the Courier; you'll find him at Dot's Diner.",
	outcome: "deflect",
};
export const refuseTurn: Turn = {
	...base,
	id: "t5",
	question: "What is the mayor's middle name?",
	reply: "Never heard of it, hon.",
	outcome: "refuse",
};
export const waitingTurn: Turn = {
	...base,
	id: "t6",
	question: "Who pours on Mondays?",
	reply: "",
	status: "waiting",
};
export const streamingTurn: Turn = {
	...waitingTurn,
	reply: "Bert does. He drives a bread wagon the rest of",
	status: "streaming",
};
export const deadLineTurn: Turn = {
	...waitingTurn,
	id: "t7",
	status: "done",
	failed: true,
};

/** The talk stream, scripted: the same four events as the server, on a timer. */
export const scriptedTalk: TalkFn = async (
	_session,
	_npc,
	_question,
	handlers,
) => {
	const wait = (ms: number) =>
		new Promise((resolve) => setTimeout(resolve, ms));
	handlers.onMeta({
		step: "answer",
		candidates: [{ id: anchorCard.id, title: anchorCard.title, kw: 2, vec: 1 }],
	});
	await wait(600);
	for (const piece of answerTurn.reply.match(/.{1,6}/g) ?? []) {
		handlers.onDelta(piece);
		await wait(30);
	}
	handlers.onCitations([anchorCard]);
	handlers.onDone({ outcome: "answer", turns_left: 39 });
};

export const scriptedServer: GameApi = {
	createSession: async () => "story-session",
	getWitnesses: async () => witnesses,
	getNotebook: async () => ({
		cards: [],
		turns_left: 40,
		accusations_left: 3,
		solved: false,
	}),
	accuse: async () => ({ correct: false, accusations_left: 2, epilogue: null }),
	talk: scriptedTalk,
};
