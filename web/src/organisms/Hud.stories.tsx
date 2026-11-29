import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { witnesses } from "../../.storybook/fixtures";
import { Hud } from "./Hud";

const meta = {
	title: "Organisms/Hud",
	component: Hud,
	args: {
		location: "The Blue Lantern",
		prompt: null,
		notebookCount: 0,
		turnsLeft: 40,
		witnesses,
		onAct: fn(),
		onTalk: fn(),
		onAccuse: fn(),
		onNotebook: fn(),
	},
	parameters: { layout: "fullscreen" },
	decorators: [
		(Story) => (
			<div className="relative h-96 w-full bg-background">{Story()}</div>
		),
	],
} satisfies Meta<typeof Hud>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Walking: Story = {};
export const NearAWitness: Story = {
	args: { prompt: "Talk to Rosie Kane", notebookCount: 3, turnsLeft: 31 },
};
export const AtTheDesk: Story = {
	args: {
		location: "9th Precinct",
		prompt: "Make an accusation",
		notebookCount: 12,
		turnsLeft: 1,
	},
};
