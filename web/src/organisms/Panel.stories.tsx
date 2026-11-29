import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Panel } from "./Panel";

const meta = {
	title: "Organisms/Panel",
	component: Panel,
	args: {
		open: true,
		onClose: fn(),
		title: "Rosie Kane",
		subtitle: "Bartender, the Blue Lantern",
		placement: "bottom",
		children: (
			<p className="p-5 font-sans text-sm text-muted-foreground">
				The panel's content goes here.
			</p>
		),
	},
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Panel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Bottom: Story = {};
export const Center: Story = {
	args: { placement: "center", title: "Notebook", subtitle: undefined },
};
export const Compact: Story = {
	args: { placement: "compact", title: "Make an accusation" },
};
