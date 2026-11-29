import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
	answerTurn,
	deadLineTurn,
	deflectTurn,
	refuseTurn,
	rosie,
	smallTalkTurn,
	streamingTurn,
	twoCardTurn,
	waitingTurn,
} from "../../.storybook/fixtures";
import { DialogueScreen } from "./DialogueScreen";

const meta = {
	title: "Screens/DialogueScreen",
	component: DialogueScreen,
	args: {
		witness: rosie,
		turns: [smallTalkTurn, answerTurn],
		busy: false,
		draft: "",
		turnsLeft: 38,
		maxLength: 300,
		onDraft: fn(),
		onSend: fn(),
		onRetry: fn(),
		onOpenCard: fn(),
		onClose: fn(),
	},
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof DialogueScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AnswerWithOneCitation: Story = {};
/** A witness you have not spoken to yet. */
export const FirstMeeting: Story = { args: { turns: [], turnsLeft: 40 } };
export const QuestionSent: Story = {
	args: { turns: [smallTalkTurn, waitingTurn], busy: true },
};
export const Streaming: Story = {
	args: { turns: [smallTalkTurn, streamingTurn], busy: true },
};
/** Several citations; one card was already held and is not filed twice. */
export const SeveralCitations: Story = {
	args: { turns: [answerTurn, twoCardTurn] },
};
/** No citation: it files nothing and does not look as if it did. */
export const SmallTalk: Story = { args: { turns: [smallTalkTurn] } };
export const Deflection: Story = { args: { turns: [deflectTurn] } };
export const Refusal: Story = { args: { turns: [refuseTurn] } };
/** The server failed: say so, and offer the question again. */
export const DeadLine: Story = {
	args: { turns: [smallTalkTurn, deadLineTurn] },
};
export const TurnCapReached: Story = { args: { turnsLeft: 0 } };
export const DraftAtTheLimit: Story = {
	args: { draft: "Where was he going? ".repeat(15) },
};
export const LongConversation: Story = {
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
