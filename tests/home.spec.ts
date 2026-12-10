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

test('release type labels appear only on version 2', async ({ page }) => {
	await page.goto('/');
	const originals = page.locator('#music-panel-originals .release-card__type');
	const image = page.locator('#music-panel-originals img').first();
	await expect(originals).toHaveCount(6);
	await expect(originals.first()).toBeHidden();
	const before = await image.boundingBox();

	await page.getByRole('radio', { name: 'Version 2' }).click();
	await expect(originals).toHaveText(['ALBUM', 'EP', 'TRACK', 'ALBUM', 'EP', 'TRACK']);
	await expect(originals.first()).toBeVisible();

	const placement = await originals.first().evaluate((label) => {
		const img = label.parentElement?.querySelector('img');
		if (!img) return null;
		const imgBox = img.getBoundingClientRect();
		const labelBox = label.getBoundingClientRect();
		const style = getComputedStyle(label);
		return {
			top: Math.abs(labelBox.top - imgBox.top),
			right: Math.abs(labelBox.right - imgBox.right),
			background: style.backgroundColor,
			color: style.color,
			radius: style.borderRadius,
			textTransform: style.textTransform,
		};
	});
	expect(placement?.top).toBeLessThan(1);
	expect(placement?.right).toBeLessThan(1);
	expect(placement?.background).toBe('rgb(0, 0, 170)');
	expect(placement?.color).toBe('rgb(255, 255, 255)');
	expect(placement?.radius).toBe('0px');
	expect(placement?.textTransform).toBe('uppercase');

	const after = await image.boundingBox();
	expect(Math.round(after?.width ?? 0)).toBe(Math.round(before?.width ?? 0));
	expect(Math.round(after?.height ?? 0)).toBe(Math.round(before?.height ?? 0));

	await page.getByRole('tab', { name: 'Collabs' }).click();
	await expect(page.locator('#music-panel-collabs .release-card__type').first()).toBeVisible();

	await page.getByRole('radio', { name: 'Version 1' }).click();
	await expect(originals.first()).toBeHidden();
});

test('typewriter runs only on version 2', async ({ page }) => {
	await page.goto('/');
	const typewriter = page.locator('[data-typewriter]');
	const text = page.locator('[data-typewriter-text]');
	await expect(typewriter).toBeHidden();

	await page.getByRole('radio', { name: 'Version 2' }).click();
	await expect(typewriter).toBeVisible();
	const stageHeight = await page
		.locator('.typewriter__stage')
		.evaluate((element) => element.getBoundingClientRect().height);
	await expect
		.poll(async () => text.textContent())
		.toMatch(/^queer/);
	const grown = (await text.textContent()) ?? '';
	expect(grown.length).toBeGreaterThanOrEqual(5);
	const stageHeightAfter = await page
		.locator('.typewriter__stage')
		.evaluate((element) => element.getBoundingClientRect().height);
	expect(stageHeightAfter).toBe(stageHeight);
	await expect(page.getByRole('button', { name: /pause|play/i })).toHaveCount(0);

	await page.getByRole('radio', { name: 'Version 1' }).click();
	await expect(typewriter).toBeHidden();
	await page.getByRole('radio', { name: 'Version 2' }).click();
	await expect
		.poll(async () => {
			const value = (await text.textContent()) ?? '';
			return value.length < 6 && 'queer dance pop...'.startsWith(value);
		})
		.toBe(true);
});

test('typewriter is static when motion is reduced', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	await page.getByRole('radio', { name: 'Version 2' }).click();
	await expect(page.locator('[data-typewriter-text]')).toHaveText('queer dance pop...');
	await expect(page.locator('[data-typewriter-caret]')).toBeHidden();
	await expect(page.getByRole('button', { name: /pause|play/i })).toHaveCount(0);
});

test('queer heart is rainbow text only on version 2', async ({ page }) => {
	await page.goto('/#about');
	const heart = page.locator('.about__heart');
	const copy = page.locator('.about__copy');
	const opening = 'I make dance pop with a queer heart and a hook in every corner.';
	await expect(heart).toHaveText('queer heart');
	await expect(copy.locator('p').first()).toHaveText(opening);

	const plain = await heart.evaluate((element) => {
		const style = getComputedStyle(element);
		const parent = getComputedStyle(element.parentElement!);
		return {
			color: style.color,
			weight: style.fontWeight,
			size: style.fontSize,
			family: style.fontFamily,
			clip: style.backgroundClip,
			animation: style.animationName,
			parentSize: parent.fontSize,
			parentFamily: parent.fontFamily,
			parentWeight: parent.fontWeight,
		};
	});
	expect(plain.color).toBe('rgb(255, 255, 255)');
	expect(plain.weight).toBe(plain.parentWeight);
	expect(plain.size).toBe(plain.parentSize);
	expect(plain.family).toBe(plain.parentFamily);
	expect(plain.clip).toBe('border-box');
	expect(plain.animation).toBe('none');

	const openingLine = copy.locator('p').first();
	const before = await openingLine.boundingBox();
	await page.getByRole('radio', { name: 'Version 2' }).click();
	await expect(copy.locator('p').first()).toHaveText(opening);

	const rainbow = await heart.evaluate((element) => {
		const style = getComputedStyle(element);
		const parent = getComputedStyle(element.parentElement!);
		return {
			fill: style.webkitTextFillColor,
			weight: style.fontWeight,
			size: style.fontSize,
			family: style.fontFamily,
			clip: style.backgroundClip,
			image: style.backgroundImage,
			duration: style.animationDuration,
			easing: style.animationTimingFunction,
			name: style.animationName,
			position: style.backgroundPosition,
			parentSize: parent.fontSize,
			parentFamily: parent.fontFamily,
		};
	});
	expect(rainbow.fill).toBe('rgba(0, 0, 0, 0)');
	expect(rainbow.weight).toBe('700');
	expect(rainbow.size).toBe(rainbow.parentSize);
	expect(rainbow.family).toBe(rainbow.parentFamily);
	expect(rainbow.clip).toBe('text');
	expect(rainbow.image).toContain('linear-gradient');
	expect(rainbow.duration).toBe('5s');
	expect(rainbow.easing).toBe('linear');
	expect(rainbow.name).not.toBe('none');

	await expect
		.poll(() => heart.evaluate((element) => getComputedStyle(element).backgroundPosition))
		.not.toBe(rainbow.position);

	const after = await openingLine.boundingBox();
	expect(Math.abs((after?.height ?? 0) - (before?.height ?? 0))).toBeLessThan(1);
	expect(Math.abs((after?.width ?? 0) - (before?.width ?? 0))).toBeLessThan(1);

	await page.getByRole('radio', { name: 'Version 1' }).click();
	await expect(heart).toHaveCSS('color', 'rgb(255, 255, 255)');
	await expect(heart).toHaveCSS('animation-name', 'none');
});

test('queer heart rainbow is static when motion is reduced', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/#about');
	await page.getByRole('radio', { name: 'Version 2' }).click();
	const heart = page.locator('.about__heart');
	const style = await heart.evaluate((element) => {
		const computed = getComputedStyle(element);
		return {
			name: computed.animationName,
			image: computed.backgroundImage,
			fill: computed.webkitTextFillColor,
			weight: computed.fontWeight,
		};
	});
	expect(style.name).toBe('none');
	expect(style.image).toContain('linear-gradient');
	expect(style.fill).toBe('rgba(0, 0, 0, 0)');
	expect(style.weight).toBe('700');
	const position = await heart.evaluate((element) => getComputedStyle(element).backgroundPosition);
	await page.waitForTimeout(400);
	await expect(heart).toHaveCSS('background-position', position);
});

test('portrait window appears only on version 2', async ({ page }, testInfo) => {
	await page.goto('/#about');
	const portrait = page.locator('.about__window');
	const opening = page.locator('.about__copy > p');
	const following = page.locator('.about__body p').first();
	await expect(portrait).toBeHidden();
	await expect(opening).toHaveText('I make dance pop with a queer heart and a hook in every corner.');

	const v1Opening = await opening.boundingBox();
	const v1Following = await following.boundingBox();

	await page.getByRole('radio', { name: 'Version 2' }).click();
	await expect(portrait).toBeVisible();
	await expect(portrait.locator('figcaption')).toHaveText('jackward.jpg');
	const image = portrait.locator('img');
	await expect(image).toHaveAttribute('src', '/about/jackward.jpg');
	await expect(image).toHaveAttribute('alt', 'Portrait of Jack Ward');
	await expect(portrait.locator('a')).toHaveCount(0);

	const style = await portrait.evaluate((element) => {
		const frame = getComputedStyle(element);
		const bar = getComputedStyle(element.querySelector('figcaption')!);
		const photo = getComputedStyle(element.querySelector('img')!);
		return {
			float: frame.cssFloat,
			radius: frame.borderRadius,
			shadow: frame.boxShadow,
			borderWidth: frame.borderTopWidth,
			borderColor: frame.borderTopColor,
			barColor: bar.color,
			barBackground: bar.backgroundColor,
			barFamily: bar.fontFamily,
			bodyFamily: getComputedStyle(document.body).fontFamily,
			filter: photo.filter,
			animation: frame.animationName,
		};
	});
	expect(style.radius).toBe('0px');
	expect(style.shadow).toBe('none');
	expect(style.borderWidth).toBe('1px');
	expect(style.borderColor).toBe('rgb(255, 255, 255)');
	expect(style.barColor).toBe('rgb(0, 0, 170)');
	expect(style.barBackground).toBe('rgb(255, 255, 255)');
	expect(style.barFamily).toBe(style.bodyFamily);
	expect(style.filter).toBe('none');
	expect(style.animation).toBe('none');

	const layout = await page.evaluate(() => {
		const box = (element: Element) => {
			const rect = element.getBoundingClientRect();
			return { top: rect.top, right: rect.right, bottom: rect.bottom, left: rect.left, width: rect.width };
		};
		const photo = document.querySelector<HTMLImageElement>('.about__window img')!;
		return {
			opening: box(document.querySelector('.about__copy > p')!),
			window: box(document.querySelector('.about__window')!),
			following: box(document.querySelector('.about__body p')!),
			inner: box(document.querySelector('#about .section__inner')!),
			photoRatio: photo.getBoundingClientRect().width / photo.getBoundingClientRect().height,
		};
	});
	expect(layout.window.top).toBeGreaterThanOrEqual(layout.opening.bottom - 1);
	expect(Math.abs(layout.opening.left - layout.inner.left)).toBeLessThan(2);
	expect(Math.abs(layout.opening.right - layout.inner.right)).toBeLessThan(2);
	expect(Math.abs(layout.photoRatio - 768 / 1024)).toBeLessThan(0.02);

	if (testInfo.project.name === 'phone') {
		expect(style.float).toBe('none');
		expect(layout.following.top).toBeGreaterThanOrEqual(layout.window.bottom - 1);
		const innerCenter = layout.inner.left + layout.inner.width / 2;
		const windowCenter = layout.window.left + layout.window.width / 2;
		expect(Math.abs(innerCenter - windowCenter)).toBeLessThan(2);
	} else {
		expect(style.float).toBe('right');
		expect(layout.window.width / layout.inner.width).toBeGreaterThan(0.28);
		expect(layout.window.width / layout.inner.width).toBeLessThan(0.33);
		expect(Math.abs(layout.window.right - layout.inner.right)).toBeLessThan(2);
		expect(layout.following.top).toBeLessThan(layout.window.bottom);
		expect(layout.window.left).toBeGreaterThan(layout.inner.left + layout.inner.width / 2);
	}

	await page.getByRole('radio', { name: 'Version 1' }).click();
	await expect(portrait).toBeHidden();
	const restoredOpening = await opening.boundingBox();
	const restoredFollowing = await following.boundingBox();
	expect(Math.abs((restoredOpening?.top ?? 0) - (v1Opening?.top ?? 0))).toBeLessThan(1);
	expect(Math.abs((restoredOpening?.height ?? 0) - (v1Opening?.height ?? 0))).toBeLessThan(1);
	expect(Math.abs((restoredFollowing?.top ?? 0) - (v1Following?.top ?? 0))).toBeLessThan(1);
});

test('release card is one named link', async ({ page }) => {
	await page.goto('/');
	const card = page.getByRole('link', { name: 'First Light' });
	await expect(card).toHaveCount(1);
	await expect(card).toHaveAttribute('href', 'https://jackward.bandcamp.com/album/first-light');
});
