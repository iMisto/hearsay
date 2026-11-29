import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { IntroCard } from "./IntroCard";

const meta = {
	title: "Molecules/IntroCard",
	component: IntroCard,
	args: { phase: "intro", onStart: fn() },
} satisfies Meta<typeof IntroCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Intro: Story = {};
export const Starting: Story = { args: { phase: "starting" } };
export const ServerDown: Story = { args: { phase: "error" } };
