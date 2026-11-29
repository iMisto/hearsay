import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ActionPrompt } from "./ActionPrompt";

const meta = {
	title: "Molecules/ActionPrompt",
	component: ActionPrompt,
	args: { label: "Talk to Rosie Kane", onAct: fn() },
} satisfies Meta<typeof ActionPrompt>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Talk: Story = {};
export const Accuse: Story = { args: { label: "Make an accusation" } };
