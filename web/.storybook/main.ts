import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
	stories: ["../src/**/*.mdx", "../src/**/*.stories.tsx"],
	addons: ["@storybook/addon-docs", "@storybook/addon-a11y"],
	framework: { name: "@storybook/react-vite", options: {} },
	// The app's Vite config carries TanStack Start and Nitro, which Storybook cannot host.
	core: {
		builder: {
			name: "@storybook/builder-vite",
			options: { viteConfigPath: ".storybook/vite.config.ts" },
		},
	},
	staticDirs: ["../public"],
};

export default config;
