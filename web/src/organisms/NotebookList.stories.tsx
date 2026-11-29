import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
	anchorCard,
	blotterCard,
	boothCard,
	fogCard,
} from "../../.storybook/fixtures";
import { NotebookList } from "./NotebookList";

const meta = {
	title: "Organisms/NotebookList",
	component: NotebookList,
	args: {
		groups: [
			{
				id: "rosie",
				name: "Rosie Kane",
				place: "the Blue Lantern",
				cards: [anchorCard, boothCard],
			},
			{
				id: "eddie",
				name: "Eddie Pruitt",
				place: "Dot's Diner",
				cards: [fogCard],
			},
			{
				id: "malloy",
				name: "Det. Frank Malloy",
				place: "the 9th Precinct",
				cards: [blotterCard],
			},
		],
		selectedId: boothCard.id,
		onSelect: fn(),
	},
	decorators: [(Story) => <div className="w-72">{Story()}</div>],
} satisfies Meta<typeof NotebookList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ThreeWitnesses: Story = {};
export const NothingSelected: Story = { args: { selectedId: null } };
