import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
	answerTurn,
	deadLineTurn,
	deflectTurn,
	refuseTurn,
	smallTalkTurn,
	streamingTurn,
	twoCardTurn,
	waitingTurn,
} from "../../.storybook/fixtures";
import { TurnRow } from "./TurnRow";

const meta = {
	title: "Molecules/TurnRow",
	component: TurnRow,
	args: {
		turn: answerTurn,
		witnessName: "Rosie Kane",
		onOpenCard: fn(),
		onRetry: fn(),
	},
	decorators: [
		(Story) => <div className="w-[36rem] max-w-full">{Story()}</div>,
	],
} satisfies Meta<typeof TurnRow>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One citation, filed by this reply. */
export const Answer: Story = {};
/** Two citations; one was already in the notebook and is not filed twice. */
export const AnswerWithHeldCard: Story = { args: { turn: twoCardTurn } };
/** No citation: nothing is filed, and nothing suggests it was. */
export const SmallTalk: Story = { args: { turn: smallTalkTurn } };
export const Deflection: Story = { args: { turn: deflectTurn } };
export const Refusal: Story = { args: { turn: refuseTurn } };
export const Waiting: Story = { args: { turn: waitingTurn } };
export const Streaming: Story = { args: { turn: streamingTurn } };
/** The server or the network failed. */
export const DeadLine: Story = { args: { turn: deadLineTurn } };
