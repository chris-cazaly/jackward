export const navItems = [
	{ id: 'music', label: 'Music' },
	{ id: 'about', label: 'About' },
	{ id: 'contact', label: 'Contact' },
] as const;

export type NavId = (typeof navItems)[number]['id'];

export function navLabel(id: NavId): string {
	const item = navItems.find((entry) => entry.id === id);
	return item ? item.label : id;
}
