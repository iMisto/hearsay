import type { Meta, StoryObj } from "@storybook/react-vite";
import { witnesses } from "../../.storybook/fixtures";
import { mountStreet } from "../game/street";
import { Street } from "./Street";

const noop = () => {};

const meta = {
	title: "Organisms/Street",
	component: Street,
	parameters: { layout: "fullscreen" },
	decorators: [
		(Story) => <div className="relative h-dvh w-full">{Story()}</div>,
	],
} satisfies Meta<typeof Street>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The block with the six witnesses in place, paused. Walking is tested in the game itself. */
export const Paused: Story = {
	args: {
		canvasRef: (element) => {
			if (!element) return;
			const street = mountStreet(element, witnesses, {
				onApproach: noop,
				onTalk: noop,
				onEnter: noop,
			});
			street.setPaused(true);
			return () => street.destroy();
		},
	},
};
