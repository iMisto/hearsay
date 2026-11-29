import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CitationChip } from "./CitationChip";

const meta = {
	title: "Atoms/CitationChip",
	component: CitationChip,
	args: { title: "Fog stops the ferry", fresh: true, onOpen: fn() },
} satisfies Meta<typeof CitationChip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Filed by this reply. */
export const Fresh: Story = {};
/** Cited again: nothing new was filed, and it does not animate. */
export const AlreadyHeld: Story = { args: { fresh: false } };
export const LongTitle: Story = {
	args: {
		title:
			"Who watches the piers at night? An editorial on the companies and their watchmen",
	},
	decorators: [(Story) => <div className="w-64">{Story()}</div>],
};
