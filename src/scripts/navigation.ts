import { navItems } from '../data/navigation';

let started = false;

export function initNavigation(): void {
	if (started) return;

	const header = document.querySelector<HTMLElement>('[data-site-header]');
	const sections = navItems
		.map((item) => document.getElementById(item.id))
		.filter((section): section is HTMLElement => section instanceof HTMLElement);

	if (!header || sections.length === 0) return;

	started = true;
	const root = document.documentElement;
	let frame = 0;
	let headerHeight = '';

	const measure = () => {
		const next = `${Math.ceil(header.getBoundingClientRect().height)}px`;
		if (next === headerHeight) return;
		headerHeight = next;
		root.style.setProperty('--header-height', next);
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

		const barHeight = header.getBoundingClientRect().height;
		const atBottom =
			window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
		const line = barHeight;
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

		if (atBottom) current = sections[sections.length - 1]?.id ?? current;

		setCurrent(current);
	};

	const schedule = () => {
		if (frame) return;
		frame = window.requestAnimationFrame(update);
	};

	const revealHeading = () => {
		const active = document.querySelector<HTMLAnchorElement>('[data-nav-id][aria-current="true"]');
		const section = active?.dataset.navId ? document.getElementById(active.dataset.navId) : null;
		const heading = section?.querySelector('h2');
		if (!heading) return;

		const overlap = heading.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
		if (overlap < -1) window.scrollBy({ top: overlap, behavior: 'auto' });
	};

	window.addEventListener('scroll', schedule, { passive: true });
	window.addEventListener('hashchange', schedule);
	window.addEventListener('pageshow', schedule);
	window.addEventListener('resize', schedule);
	window.addEventListener('load', schedule);

	const observer = new ResizeObserver(() => {
		measure();
		revealHeading();
		schedule();
	});
	observer.observe(header);

	update();
}
