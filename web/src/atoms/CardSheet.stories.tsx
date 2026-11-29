import type { Meta, StoryObj } from "@storybook/react-vite";
import { blotterCard, fogCard } from "../../.storybook/fixtures";
import { CardSheet } from "./CardSheet";

const meta = {
	title: "Atoms/CardSheet",
	component: CardSheet,
	args: { card: fogCard, toldBy: "Eddie Pruitt" },
	decorators: [(Story) => <div className="w-96">{Story()}</div>],
} satisfies Meta<typeof CardSheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Clipping: Story = {};
/** A blotter row: the header does not repeat the title. */
export const Blotter: Story = {
	args: { card: blotterCard, toldBy: "Det. Frank Malloy" },
};
export const NoTeller: Story = { args: { toldBy: undefined } };
