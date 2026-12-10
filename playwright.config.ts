import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
	testDir: 'tests',
	fullyParallel: true,
	use: {
		baseURL: 'http://127.0.0.1:4321',
	},
	webServer: {
		command: 'npm run dev -- --host 127.0.0.1 --port 4321',
		url: 'http://127.0.0.1:4321',
		reuseExistingServer: !process.env.CI,
	},
	projects: [
		{
			name: 'phone',
			use: { ...devices['Pixel 5'] },
		},
		{
			name: 'desktop',
			use: { viewport: { width: 1280, height: 800 } },
		},
	],
});
