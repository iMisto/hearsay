import type { Preview } from "@storybook/react-vite";
import "../src/styles.css";

// Dark only (DESIGN.md), as the root route sets it.
document.documentElement.classList.add("dark");

const preview: Preview = {
	parameters: {
		options: {
			storySort: {
				order: [
					"Anatomy",
					"Atoms",
					"Molecules",
					"Organisms",
					"Screens",
					"Views",
				],
			},
		},
		a11y: { test: "todo" },
		layout: "centered",
	},
	tags: ["autodocs"],
};

export default preview;
