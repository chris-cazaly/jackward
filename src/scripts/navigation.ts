import { navItems } from '../data/navigation';

let started = false;

export function initNavigation(): void {
	if (started) return;

	const header = document.querySelector<HTMLElement>('[data-site-header]');
	const hero = document.querySelector<HTMLElement>('[data-hero]');
	const homeLink = document.querySelector<HTMLAnchorElement>('[data-home-link]');
	const expandedNav = document.querySelector<HTMLElement>('.nav-links--expanded');
	const video = document.querySelector<HTMLElement>('[data-featured-video]');
	const sections = navItems
		.map((item) => document.getElementById(item.id))
		.filter((section): section is HTMLElement => section instanceof HTMLElement);

	if (!header || !hero || !homeLink || !expandedNav || !video || sections.length === 0) return;

	started = true;
	const root = document.documentElement;
	const sectionIds = new Set(sections.map((section) => section.id));
	let frame = 0;
	let suppressCompact = false;
	let lastScrollY = window.scrollY;
	let headerHeight = '';
	// Keeps the compact bar up for a deep link until the browser applies fragment scrolling.
	let holdCompactForFragment = hashedSection() !== null;

	function hashedSection(): string | null {
		const id = location.hash.replace(/^#/, '');
		return sectionIds.has(id) ? id : null;
	}

	const measure = () => {
		const next = `${Math.ceil(header.getBoundingClientRect().height)}px`;
		if (next === headerHeight) return;
		headerHeight = next;
		root.style.setProperty('--header-height', next);
	};

	const applyCompact = (on: boolean) => {
		if (on) root.dataset.compact = 'true';
		else delete root.dataset.compact;

		header.inert = !on;
		expandedNav.inert = on;
		video.inert = on;
	};

	const setCurrent = (id: string | null) => {
		document.querySelectorAll<HTMLAnchorElement>('[data-nav-id]').forEach((link) => {
			if (id && link.dataset.navId === id) link.setAttribute('aria-current', 'true');
			else link.removeAttribute('aria-current');
		});
	};

	const update = () => {
		frame = 0;
		measure();

		const scrollY = window.scrollY;
		const heroBottom = hero.getBoundingClientRect().bottom;
		const barHeight = header.getBoundingClientRect().height;
		// The bar covers the bottom of the landing area once that edge reaches the bar.
		const heroCovered = heroBottom <= barHeight + 8;
		if (suppressCompact && (heroBottom > barHeight + 24 || scrollY > lastScrollY + 1)) {
			suppressCompact = false;
		}
		if (holdCompactForFragment && heroCovered) holdCompactForFragment = false;
		lastScrollY = scrollY;

		const compact = suppressCompact ? false : holdCompactForFragment || heroCovered;
		applyCompact(compact);

		const atBottom =
			window.innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
		// Use the bar's layout height. Its transformed position is mid-animation on the frame it appears.
		const line = compact ? barHeight : 0;
		let current: string | null = null;
		let nearestBelow: { id: string; top: number } | null = null;

		for (const section of sections) {
			const top = section.getBoundingClientRect().top;
			if (top <= line + 1) current = section.id;
			else if (!nearestBelow || top < nearestBelow.top) nearestBelow = { id: section.id, top };
		}

		// Scroll-margin can leave the target a few pixels below the bar on the first jump.
		const slack = Math.max(24, line * 0.5);
		if (nearestBelow && nearestBelow.top - line <= slack) current = nearestBelow.id;

		if (compact && atBottom) current = sections[sections.length - 1]?.id ?? current;

		setCurrent(current);
	};

	const schedule = () => {
		if (frame) return;
		frame = window.requestAnimationFrame(update);
	};

	const revealHeading = () => {
		if (root.dataset.compact !== 'true') return;

		const active = document.querySelector<HTMLAnchorElement>('[data-nav-id][aria-current="true"]');
		const section = active?.dataset.navId ? document.getElementById(active.dataset.navId) : null;
		const heading = section?.querySelector('h2');
		if (!heading) return;

		const overlap = heading.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
		if (overlap < -1) window.scrollBy({ top: overlap, behavior: 'auto' });
	};

	// Runs before the browser follows the link, for both click and keyboard activation.
	homeLink.addEventListener('click', () => {
		suppressCompact = true;
		holdCompactForFragment = false;
		lastScrollY = window.scrollY;
		delete root.dataset.compact;
		schedule();
	});

	document.querySelectorAll<HTMLAnchorElement>('[data-nav-id]').forEach((link) => {
		link.addEventListener('pointerdown', () => {
			suppressCompact = false;
			schedule();
		});
	});

	header.addEventListener('transitionend', schedule);
	window.addEventListener('scroll', schedule, { passive: true });
	window.addEventListener('hashchange', schedule);
	window.addEventListener('pageshow', schedule);
	window.addEventListener('resize', schedule);
	window.addEventListener('load', () => {
		requestAnimationFrame(() => {
			requestAnimationFrame(() => {
				const covered =
					hero.getBoundingClientRect().bottom <= header.getBoundingClientRect().height + 8;
				if (window.scrollY < 10 || covered) holdCompactForFragment = false;
				update();
			});
		});
	});

	const observer = new ResizeObserver(() => {
		measure();
		revealHeading();
		schedule();
	});
	observer.observe(header);

	update();
}
