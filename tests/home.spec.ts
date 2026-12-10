import { expect, test } from '@playwright/test';

test('page does not scroll sideways', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 700 });
	await page.goto('/');

	const overflows = await page.evaluate(
		() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
	);
	expect(overflows).toBe(false);
});

test('music link opens the section under the compact header', async ({ page }) => {
	await page.goto('/');
	await page.locator('.nav-links--expanded').getByRole('link', { name: 'Music' }).click();

	await expect(page).toHaveURL(/#music$/);
	await expect(page.locator('.site-header')).toBeVisible();
	await expect(page.locator('.nav-links--expanded')).toBeHidden();
	await expect(page.locator('.site-header').getByRole('link', { name: 'Music' })).toHaveAttribute(
		'aria-current',
		'true',
	);

	await expect
		.poll(async () => {
			const heading = await page.getByRole('heading', { level: 2, name: 'Music' }).boundingBox();
			const bar = await page.locator('.site-header').boundingBox();
			if (!heading || !bar) return -1;
			return heading.y - (bar.y + bar.height);
		})
		.toBeGreaterThanOrEqual(-1);
});

test('title returns to the landing area', async ({ page }) => {
	await page.goto('/#contact');
	await expect(page.locator('.site-header')).toBeVisible();

	await page.locator('[data-home-link]').click();

	await expect(page).toHaveURL(/#top$/);
	await expect(page.locator('.site-header')).toBeHidden();
	await expect
		.poll(async () => {
			const title = await page.getByRole('heading', { level: 1, name: 'Jack Ward' }).boundingBox();
			if (!title) return false;
			return title.y >= 0 && title.y < 240;
		})
		.toBe(true);
});

test('cold load of a section URL', async ({ page }) => {
	await page.goto('/#about');

	await expect(page.locator('.site-header')).toBeVisible();
	await expect(page.locator('.site-header').getByRole('link', { name: 'About' })).toHaveAttribute(
		'aria-current',
		'true',
	);

	const heading = await page.getByRole('heading', { level: 2, name: 'About' }).boundingBox();
	const bar = await page.locator('.site-header').boundingBox();
	expect(heading).not.toBeNull();
	expect(bar).not.toBeNull();
	expect(heading!.y).toBeGreaterThanOrEqual(bar!.y + bar!.height - 1);
});

test('direct section URL and browser back', async ({ page }) => {
	await page.goto('/');
	await page.goto('/#about');

	await expect(page.locator('.site-header')).toBeVisible();
	await expect(page.locator('.site-header').getByRole('link', { name: 'About' })).toHaveAttribute(
		'aria-current',
		'true',
	);

	const heading = await page.getByRole('heading', { level: 2, name: 'About' }).boundingBox();
	const bar = await page.locator('.site-header').boundingBox();
	expect(heading).not.toBeNull();
	expect(bar).not.toBeNull();
	expect(heading!.y).toBeGreaterThanOrEqual(bar!.y + bar!.height - 1);

	await page.goBack();
	await expect(page.locator('.site-header')).toBeHidden();
	await expect(page.getByRole('heading', { level: 1, name: 'Jack Ward' })).toBeVisible();
});

test('youtube player loads only after the poster is activated', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('iframe')).toHaveCount(0);

	await page.getByRole('link', { name: 'Play featured Jack Ward video' }).click();

	await expect(page).toHaveURL(/127\.0\.0\.1:4321/);
	const frame = page.locator('iframe');
	await expect(frame).toHaveCount(1);
	await expect(frame).toHaveAttribute('src', /youtube-nocookie\.com\/embed\/placeholder\?autoplay=1/);
	await expect(frame).toHaveAttribute('title', 'Jack Ward featured video');
});

test('reduced motion uses instant scrolling', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');

	await expect
		.poll(() =>
			page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior),
		)
		.toBe('auto');

	const duration = await page
		.locator('.site-header')
		.evaluate((element) => getComputedStyle(element).transitionDuration);
	expect(duration === '0s' || duration === '0s, 0s').toBe(true);
});

test('core links work without javascript', async ({ browser }) => {
	const context = await browser.newContext({ javaScriptEnabled: false });
	const page = await context.newPage();

	await page.goto('/');
	await expect(page.locator('.site-header')).toBeHidden();
	await page.locator('.nav-links--expanded').getByRole('link', { name: 'About' }).click();
	await expect(page).toHaveURL(/#about$/);
	await expect(page.getByRole('heading', { level: 2, name: 'About' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Play featured Jack Ward video' })).toHaveAttribute(
		'href',
		/youtube\.com\/watch\?v=placeholder/,
	);
	await expect(page.getByRole('link', { name: 'Jack Ward on Bandcamp' })).toHaveAttribute(
		'href',
		'https://jackward.bandcamp.com',
	);
	await expect(page.getByRole('link', { name: 'First Light' })).toHaveAttribute(
		'href',
		/album\/first-light/,
	);

	await context.close();
});

test('release card is one named link', async ({ page }) => {
	await page.goto('/');
	const card = page.getByRole('link', { name: 'First Light' });
	await expect(card).toHaveCount(1);
	await expect(card).toHaveAttribute('href', 'https://jackward.bandcamp.com/album/first-light');
});
