import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
	answerTurn,
	rosie,
	smallTalkTurn,
	witnesses,
} from "../../.storybook/fixtures";
import { GameScreen } from "./GameScreen";

const meta = {
	title: "Screens/GameScreen",
	component: GameScreen,
	args: {
		phase: "playing",
		// The street itself has its own story; here it is an empty lot.
		canvasRef: fn(),
		onStart: fn(),
		hud: {
			location: "The Blue Lantern",
			prompt: "Talk to Rosie Kane",
			notebookCount: 2,
			turnsLeft: 38,
			witnesses,
			onAct: fn(),
			onTalk: fn(),
			onAccuse: fn(),
			onNotebook: fn(),
		},
		dialogue: {
			witness: null,
			turns: [],
			busy: false,
			draft: "",
			turnsLeft: 38,
			maxLength: 300,
			onDraft: fn(),
			onSend: fn(),
			onRetry: fn(),
			onOpenCard: fn(),
			onClose: fn(),
		},
		notebook: {
			open: false,
			groups: [],
			selected: null,
			selectedToldBy: undefined,
			onSelect: fn(),
			onClose: fn(),
		},
		accuse: {
			open: false,
			suspects: witnesses,
			cards: [],
			suspect: null,
			evidence: [],
			slots: 3,
			status: "idle",
			left: 3,
			epilogue: null,
			onSuspect: fn(),
			onToggleEvidence: fn(),
			onSubmit: fn(),
			onClose: fn(),
		},
	},
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof GameScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Intro: Story = { args: { phase: "intro" } };
export const Starting: Story = { args: { phase: "starting" } };
export const ServerDown: Story = { args: { phase: "error" } };
export const Walking: Story = {};
export const Talking: Story = {
	args: {
		dialogue: {
			...meta.args.dialogue,
			witness: rosie,
			turns: [smallTalkTurn, answerTurn],
		},
	},
};
