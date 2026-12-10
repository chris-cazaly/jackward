// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Pages publishes this repo at https://chris-cazaly.github.io/jackward/.
// The deploy workflow sets GITHUB_PAGES. Local dev and tests stay at the domain root.
const base = process.env.GITHUB_PAGES === 'true' ? '/jackward' : '/';

// https://astro.build/config
export default defineConfig({
	site: 'https://chris-cazaly.github.io',
	base,
});
