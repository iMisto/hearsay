import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { anchorCard, fogCard } from "../../.storybook/fixtures";
import { NotebookEntry } from "./NotebookEntry";

const meta = {
	title: "Molecules/NotebookEntry",
	component: NotebookEntry,
	args: { card: anchorCard, selected: false, onSelect: fn() },
	decorators: [(Story) => <ul className="w-72">{Story()}</ul>],
} satisfies Meta<typeof NotebookEntry>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Selected: Story = { args: { selected: true } };
/** A long quote is cut at two lines. */
export const LongQuote: Story = {
	args: { card: { ...fogCard, quote: fogCard.body } },
};
