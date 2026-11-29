import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect } from "storybook/test";
import { scriptedServer } from "../../.storybook/fixtures";
import { GameProvider } from "../stores/GameContext";
import { createGame } from "../stores/game";
import { GameView } from "./GameView";

const meta = {
	title: "Views/GameView",
	component: GameView,
	tags: ["!autodocs"],
	parameters: { layout: "fullscreen" },
	// A fresh game per story, on the scripted server: no network.
	decorators: [
		(Story) => {
			const [game] = useState(() => createGame(scriptedServer));
			return <GameProvider value={game}>{Story()}</GameProvider>;
		},
	],
} satisfies Meta<typeof GameView>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Take the case, and the street appears with the HUD over it. */
export const Default: Story = {
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: "Take the case" }),
		);
		await expect(
			await canvas.findByRole("button", { name: /Notebook/ }),
		).toBeVisible();
	},
};
