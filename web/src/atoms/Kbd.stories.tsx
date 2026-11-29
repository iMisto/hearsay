import type { Meta, StoryObj } from "@storybook/react-vite";
import { Kbd } from "./Kbd";

const meta = { title: "Atoms/Kbd", component: Kbd } satisfies Meta<typeof Kbd>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Letter: Story = { args: { children: "E" } };
export const Word: Story = { args: { children: "Esc" } };
