const SLIDE_DURATION = '450ms';
const SLIDE_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

let started = false;

export function initMusicTabs(): void {
	if (started) return;

	const root = document.querySelector<HTMLElement>('[data-music-tabs]');
	if (!root) return;

	const tabs = [...root.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
	const viewport = root.querySelector<HTMLElement>('[data-music-viewport]');
	const track = root.querySelector<HTMLElement>('[data-music-track]');
	if (!viewport || !track || tabs.length === 0) return;

	const panels = tabs
		.map((tab) => {
			const id = tab.getAttribute('aria-controls');
			return id ? document.getElementById(id) : null;
		})
		.filter((panel): panel is HTMLElement => panel instanceof HTMLElement);

	if (panels.length !== tabs.length) return;

	started = true;
	const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
	let primed = false;
	let sliding = false;

	const reduced = () => motion.matches;

	const currentIndex = () => Number(track.dataset.index ?? '0');

	const translateX = () => {
		const value = getComputedStyle(track).transform;
		if (!value || value === 'none') return 0;
		return new DOMMatrix(value).m41;
	};

	const syncHeight = () => {
		if (sliding) return;
		const panel = panels[currentIndex()];
		if (!panel) return;
		viewport.style.transition = 'none';
		viewport.style.height = `${panel.offsetHeight}px`;
	};

	// A fresh ease-out from the current position, so an interrupted slide
	// starts quickly instead of playing the previous curve backwards.
	const slideTo = (index: number, animate: boolean) => {
		const transform = `translateX(${-index * 100}%)`;
		const height = `${panels[index].offsetHeight}px`;

		if (!animate || reduced()) {
			sliding = false;
			track.style.transition = 'none';
			viewport.style.transition = 'none';
			track.style.transform = transform;
			viewport.style.height = height;
			return;
		}

		const fromX = translateX();
		const fromHeight = viewport.getBoundingClientRect().height;
		track.style.transition = 'none';
		viewport.style.transition = 'none';
		track.style.transform = `translateX(${fromX}px)`;
		viewport.style.height = `${fromHeight}px`;
		void track.offsetWidth;
		sliding = true;
		track.style.transition = `transform ${SLIDE_DURATION} ${SLIDE_EASING}`;
		viewport.style.transition = `height ${SLIDE_DURATION} ${SLIDE_EASING}`;
		track.style.transform = transform;
		viewport.style.height = height;
	};

	const select = (tab: HTMLButtonElement, moveFocus: boolean) => {
		const index = tabs.indexOf(tab);
		if (index < 0) return;

		const previous = currentIndex();
		tabs.forEach((item, itemIndex) => {
			const selected = itemIndex === index;
			item.setAttribute('aria-selected', selected ? 'true' : 'false');
			item.tabIndex = selected ? 0 : -1;
		});

		panels.forEach((panel, panelIndex) => {
			const selected = panelIndex === index;
			panel.inert = !selected;
			panel.setAttribute('aria-hidden', selected ? 'false' : 'true');
		});

		track.dataset.index = String(index);
		slideTo(index, primed && index !== previous);
		primed = true;
		if (moveFocus) tab.focus();
	};

	track.addEventListener('transitionend', (event) => {
		if (event.target !== track || event.propertyName !== 'transform') return;
		const target = -currentIndex() * track.offsetWidth;
		if (Math.abs(translateX() - target) > 1) return;
		sliding = false;
		syncHeight();
	});

	root.addEventListener('click', (event) => {
		const target = event.target;
		if (!(target instanceof Element)) return;
		const tab = target.closest<HTMLButtonElement>('[role="tab"]');
		if (!tab || !root.contains(tab)) return;
		select(tab, false);
	});

	root.addEventListener('keydown', (event) => {
		const index = tabs.indexOf(document.activeElement as HTMLButtonElement);
		if (index < 0) return;

		let next = index;
		if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
		else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
		else if (event.key === 'Home') next = 0;
		else if (event.key === 'End') next = tabs.length - 1;
		else return;

		event.preventDefault();
		select(tabs[next], true);
	});

	const observer = new ResizeObserver(() => {
		syncHeight();
	});
	for (const panel of panels) observer.observe(panel);

	const current = tabs.find((tab) => tab.getAttribute('aria-selected') === 'true') ?? tabs[0];
	select(current, false);
}
