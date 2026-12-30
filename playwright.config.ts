import { defineConfig } from "@playwright/test";
export default defineConfig({
	testMatch: "**/*.spec.ts",
	timeout: 180000,
	workers: 1,
	retries: process.env.BASE_URL ? 1 : 0,
	expect: { timeout: 12000 },
	use: {
		actionTimeout: 15000,
		baseURL: process.env.BASE_URL || "http://localhost:8787",
		launchOptions: { executablePath: process.env.CHROME },
	},
	webServer: process.env.BASE_URL
		? undefined
		: {
				command: "npx wrangler dev --port 8787",
				url: "http://localhost:8787",
				reuseExistingServer: true,
			},
});
