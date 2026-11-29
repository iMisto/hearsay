import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
	anchorCard,
	blotterCard,
	boothCard,
	fogCard,
} from "../../.storybook/fixtures";
import { NotebookScreen } from "./NotebookScreen";

const groups = [
	{
		id: "rosie",
		name: "Rosie Kane",
		place: "the Blue Lantern",
		cards: [anchorCard, boothCard],
	},
	{ id: "eddie", name: "Eddie Pruitt", place: "Dot's Diner", cards: [fogCard] },
	{
		id: "malloy",
		name: "Det. Frank Malloy",
		place: "the 9th Precinct",
		cards: [blotterCard],
	},
];

const meta = {
	title: "Screens/NotebookScreen",
	component: NotebookScreen,
	args: {
		open: true,
		groups,
		selected: fogCard,
		selectedToldBy: "Eddie Pruitt",
		onSelect: fn(),
		onClose: fn(),
	},
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof NotebookScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CardOpen: Story = {};
export const NothingSelected: Story = {
	args: { selected: null, selectedToldBy: undefined },
};
export const Empty: Story = {
	args: { groups: [], selected: null, selectedToldBy: undefined },
};
