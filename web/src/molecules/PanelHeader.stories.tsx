import type { Meta, StoryObj } from "@storybook/react-vite";
import { Dialog, DialogContent } from "@ui-sdk/react/dialog";
import { PanelHeader } from "./PanelHeader";

const meta = {
	title: "Molecules/PanelHeader",
	component: PanelHeader,
	args: { title: "Rosie Kane", subtitle: "Bartender, the Blue Lantern" },
	// Its title and close parts need a dialog around them.
	decorators: [
		(Story) => (
			<Dialog open>
				<DialogContent className="gap-0 bg-card p-0">{Story()}</DialogContent>
			</Dialog>
		),
	],
} satisfies Meta<typeof PanelHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithSubtitle: Story = {};
export const TitleOnly: Story = {
	args: { title: "Notebook", subtitle: undefined },
};
export const LongName: Story = {
	args: {
		title: "Detective Sergeant Francis Xavier Malloy of the Harbor Division",
		subtitle:
			"Detective, 9th Precinct, Front Street, Port Ashby, on the night desk",
	},
};
