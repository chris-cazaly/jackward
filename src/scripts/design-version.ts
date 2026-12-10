import {
	defaultDesignVersion,
	designVersionAttribute,
	designVersions,
	type DesignVersion,
} from '../data/versions';

export { defaultDesignVersion, designVersionAttribute, type DesignVersion };

export const designVersionEvent = 'designversionchange';

const versionIds = new Set<string>(designVersions.map((version) => version.id));

export function isDesignVersion(value: string | null | undefined): value is DesignVersion {
	return typeof value === 'string' && versionIds.has(value);
}

export function getDesignVersion(): DesignVersion {
	const value = document.documentElement.getAttribute(designVersionAttribute);
	return isDesignVersion(value) ? value : defaultDesignVersion;
}

function controls(): HTMLButtonElement[] {
	return [...document.querySelectorAll<HTMLButtonElement>('[data-design-version-option]')];
}

function syncControls(version: DesignVersion): void {
	for (const control of controls()) {
		const selected = control.dataset.designVersionOption === version;
		control.setAttribute('aria-checked', selected ? 'true' : 'false');
		control.tabIndex = selected ? 0 : -1;
	}
}

export function setDesignVersion(version: DesignVersion): void {
	const root = document.documentElement;
	const current = root.getAttribute(designVersionAttribute);
	root.setAttribute(designVersionAttribute, version);
	syncControls(version);
	if (current === version) return;
	document.dispatchEvent(new CustomEvent<DesignVersion>(designVersionEvent, { detail: version }));
}

export function onDesignVersionChange(listener: (version: DesignVersion) => void): () => void {
	const handler = (event: Event) => {
		const detail = (event as CustomEvent<DesignVersion>).detail;
		if (isDesignVersion(detail)) listener(detail);
	};
	document.addEventListener(designVersionEvent, handler);
	return () => document.removeEventListener(designVersionEvent, handler);
}

let started = false;

export function initDesignVersion(): void {
	if (started) return;
	const group = document.querySelector<HTMLElement>('[data-design-version-switch]');
	if (!group) return;

	started = true;
	setDesignVersion(getDesignVersion());

	group.addEventListener('click', (event) => {
		const control = (event.target as Element | null)?.closest<HTMLButtonElement>(
			'[data-design-version-option]',
		);
		if (!control || !group.contains(control)) return;
		const version = control.dataset.designVersionOption;
		if (!isDesignVersion(version)) return;
		setDesignVersion(version);
	});

	group.addEventListener('keydown', (event) => {
		if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) {
			return;
		}
		const items = controls().filter((control) => group.contains(control));
		const index = items.indexOf(event.target as HTMLButtonElement);
		if (index < 0) return;
		event.preventDefault();

		let next = index;
		if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % items.length;
		else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
			next = (index - 1 + items.length) % items.length;
		} else if (event.key === 'Home') next = 0;
		else next = items.length - 1;

		const version = items[next]?.dataset.designVersionOption;
		if (!isDesignVersion(version)) return;
		setDesignVersion(version);
		items[next].focus({ preventScroll: true });
	});
}
