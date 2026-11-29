import type { Meta, StoryObj } from "@storybook/react-vite";
import { ThinkingIndicator } from "./ThinkingIndicator";

const meta = {
	title: "Atoms/ThinkingIndicator",
	component: ThinkingIndicator,
	args: { label: "Rosie Kane is thinking" },
} satisfies Meta<typeof ThinkingIndicator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
