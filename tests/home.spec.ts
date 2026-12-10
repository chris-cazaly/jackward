import { expect, test } from '@playwright/test';

test('page does not scroll sideways', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 700 });
	await page.goto('/');

	const overflows = await page.evaluate(
		() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
	);
	expect(overflows).toBe(false);
});

test('music link opens the section under the header', async ({ page }) => {
	await page.goto('/');
	await page.locator('.site-header').getByRole('link', { name: 'Music' }).click();

	await expect(page).toHaveURL(/#music$/);
	await expect(page.locator('.site-header')).toBeVisible();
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

test('wordmark returns to the landing heading', async ({ page }) => {
	await page.goto('/#contact');
	await expect(page.locator('.site-header')).toBeVisible();

	await page.locator('[data-home-link]').click();

	await expect(page).toHaveURL(/#top$/);
	await expect(page.locator('.site-header')).toBeVisible();
	await expect
		.poll(async () => {
			const title = await page.getByRole('heading', { level: 1, name: 'JACK WARD' }).boundingBox();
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
	await expect(page.locator('.site-header')).toBeVisible();
	await expect(page.getByRole('heading', { level: 1, name: 'JACK WARD' })).toBeVisible();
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
	await expect(page.locator('.site-header')).toBeVisible();
	await page.locator('.site-header').getByRole('link', { name: 'About' }).click();
	await expect(page).toHaveURL(/#about$/);
	await expect(page.getByRole('heading', { level: 2, name: 'About' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Jack Ward on Bandcamp' })).toHaveCount(0);
	await expect(page.getByRole('link', { name: 'First Light' })).toHaveAttribute(
		'href',
		/album\/first-light/,
	);

	await context.close();
});

test('music tabs swap the visible collection', async ({ page }) => {
	await page.goto('/');

	const originals = page.getByRole('tab', { name: 'Originals' });
	const collabs = page.getByRole('tab', { name: 'Collabs' });
	await expect(originals).toHaveAttribute('aria-selected', 'true');
	await expect(page.getByRole('link', { name: 'First Light' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Low Tide' })).toBeHidden();
	await expect(page.getByRole('link', { name: /SoundCloud/i })).toHaveCount(0);

	await collabs.click();
	await expect(page).toHaveURL(/\/$/);
	await expect(collabs).toHaveAttribute('aria-selected', 'true');
	await expect(page.getByRole('link', { name: 'Low Tide' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'First Light' })).toBeHidden();
	await expect(page.getByRole('link', { name: 'Low Tide' })).toHaveAttribute(
		'href',
		'https://jackward.bandcamp.com/album/low-tide',
	);

	await page.keyboard.press('ArrowLeft');
	await expect(originals).toBeFocused();
	await expect(originals).toHaveAttribute('aria-selected', 'true');
	await expect(page.getByRole('link', { name: 'First Light' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Low Tide' })).toBeHidden();
});

test('design version switches in place', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	await expect(page.locator('html')).toHaveAttribute('data-design-version', 'v1');
	await expect(page.getByRole('radio', { name: 'Version 1' })).toHaveAttribute(
		'aria-checked',
		'true',
	);

	await page.getByRole('tab', { name: 'Collabs' }).click();
	await page.locator('.site-header').getByRole('link', { name: 'About' }).click();
	await expect(page.locator('.site-header').getByRole('link', { name: 'About' })).toHaveAttribute(
		'aria-current',
		'true',
	);

	const before = await page.evaluate(() => window.scrollY);
	await page.getByRole('radio', { name: 'Version 2' }).click();

	await expect(page.locator('html')).toHaveAttribute('data-design-version', 'v2');
	await expect(page.getByRole('radio', { name: 'Version 2' })).toHaveAttribute(
		'aria-checked',
		'true',
	);
	await expect(page.getByRole('radio', { name: 'Version 1' })).toHaveAttribute(
		'aria-checked',
		'false',
	);
	await expect(page).toHaveURL(/#about$/);
	await expect(page.getByRole('tab', { name: 'Collabs' })).toHaveAttribute('aria-selected', 'true');
	const after = await page.evaluate(() => window.scrollY);
	expect(Math.abs(after - before)).toBeLessThan(2);
	await expect
		.poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor))
		.toBe('rgb(0, 0, 170)');

	await page.getByRole('radio', { name: 'Version 1' }).click();
	await expect(page.locator('html')).toHaveAttribute('data-design-version', 'v1');
	await expect(page.getByRole('tab', { name: 'Collabs' })).toHaveAttribute('aria-selected', 'true');
});

test('release card is one named link', async ({ page }) => {
	await page.goto('/');
	const card = page.getByRole('link', { name: 'First Light' });
	await expect(card).toHaveCount(1);
	await expect(card).toHaveAttribute('href', 'https://jackward.bandcamp.com/album/first-light');
});
