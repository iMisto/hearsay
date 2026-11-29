import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
	anchorCard,
	boothCard,
	notebook,
	witnesses,
} from "../../.storybook/fixtures";
import { AccuseScreen } from "./AccuseScreen";

const meta = {
	title: "Screens/AccuseScreen",
	component: AccuseScreen,
	args: {
		open: true,
		suspects: witnesses,
		cards: notebook,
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
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof AccuseScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NothingChosen: Story = {};
export const ReadyToAccuse: Story = {
	args: { suspect: "rosie", evidence: [anchorCard.id, boothCard.id] },
};
/** Three cards attached: the others cannot be added. */
export const EvidenceFull: Story = {
	args: { suspect: "rosie", evidence: notebook.slice(0, 3).map((c) => c.id) },
};
export const Sending: Story = {
	args: { ...ReadyToAccuse.args, status: "sending" },
};
export const NotConvinced: Story = {
	args: { ...ReadyToAccuse.args, status: "wrong", left: 2 },
};
export const EmptyNotebook: Story = { args: { cards: [] } };
export const OutOfAccusations: Story = { args: { left: 0 } };
/** Fixture text, not the game's ending. */
export const Solved: Story = {
	args: {
		left: 0,
		epilogue:
			"The fog lifts off the water a little after six.\n\nThe rest is in the morning paper.",
	},
};
