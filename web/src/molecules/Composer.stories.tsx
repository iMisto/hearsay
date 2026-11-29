import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Composer } from "./Composer";

const meta = {
	title: "Molecules/Composer",
	component: Composer,
	args: {
		value: "",
		onChange: fn(),
		onSend: fn(),
		canSend: true,
		locked: false,
		maxLength: 300,
		placeholder: "Ask Rosie a question",
		note: "37 questions left",
	},
	decorators: [
		(Story) => <div className="w-[36rem] max-w-full bg-card">{Story()}</div>,
	],
} satisfies Meta<typeof Composer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const WithDraft: Story = {
	args: { value: "Who sits in the back booth?" },
};
/** A reply is on its way: typing is allowed, sending is not. */
export const ReplyOnItsWay: Story = {
	args: { value: "And after that?", canSend: false },
};
export const AtTheLimit: Story = {
	args: { value: "Where was he going? ".repeat(15) },
};
/** The session's questions are used up. */
export const Locked: Story = {
	args: {
		locked: true,
		note: "No questions left. Make your accusation at the precinct.",
	},
};
