import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
	answerTurn,
	deflectTurn,
	refuseTurn,
	smallTalkTurn,
	twoCardTurn,
	waitingTurn,
} from "../../.storybook/fixtures";
import { Thread } from "./Thread";

const meta = {
	title: "Organisms/Thread",
	component: Thread,
	args: {
		turns: [smallTalkTurn, answerTurn],
		witnessName: "Rosie Kane",
		onOpenCard: fn(),
		onRetry: fn(),
	},
	decorators: [
		(Story) => (
			<div className="flex h-96 w-[40rem] max-w-full flex-col bg-card">
				{Story()}
			</div>
		),
	],
} satisfies Meta<typeof Thread>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Short: Story = {};
export const WaitingForReply: Story = {
	args: { turns: [smallTalkTurn, waitingTurn] },
};
/** Longer than the panel: scroll up and the jump-to-latest button shows. */
export const Long: Story = {
	args: {
		turns: [
			smallTalkTurn,
			answerTurn,
			twoCardTurn,
			deflectTurn,
			refuseTurn,
		].flatMap((turn, i) => [
			turn,
			{ ...turn, id: `${turn.id}-again-${i}`, filed: [] },
		]),
	},
};
