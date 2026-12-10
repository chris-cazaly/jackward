export const releaseTypes = ['EP', 'TRACK', 'ALBUM'] as const;

export type ReleaseType = (typeof releaseTypes)[number];

export interface Release {
	title: string;
	href: string;
	image: string;
	releaseType: ReleaseType;
}

/** Display order is the array order. Titles, artwork, URLs, and release types are placeholders. */
export const originals: Release[] = [
	{
		title: 'First Light',
		href: 'https://jackward.bandcamp.com/album/first-light',
		image: '/artwork/first-light.svg',
		releaseType: 'ALBUM',
	},
	{
		title: 'North Road',
		href: 'https://jackward.bandcamp.com/album/north-road',
		image: '/artwork/north-road.svg',
		releaseType: 'EP',
	},
	{
		title: 'East Lane',
		href: 'https://jackward.bandcamp.com/album/east-lane',
		image: '/artwork/east-lane.svg',
		releaseType: 'TRACK',
	},
	{
		title: 'Soft Alarm',
		href: 'https://jackward.bandcamp.com/album/soft-alarm',
		image: '/artwork/soft-alarm.svg',
		releaseType: 'ALBUM',
	},
	{
		title: 'Open Window',
		href: 'https://jackward.bandcamp.com/album/open-window',
		image: '/artwork/open-window.svg',
		releaseType: 'EP',
	},
	{
		title: 'Half Past',
		href: 'https://jackward.bandcamp.com/album/half-past',
		image: '/artwork/half-past.svg',
		releaseType: 'TRACK',
	},
];

/** Display order is the array order. Titles, artwork, URLs, and release types are placeholders. */
export const collabs: Release[] = [
	{
		title: 'Low Tide',
		href: 'https://jackward.bandcamp.com/album/low-tide',
		image: '/artwork/low-tide.svg',
		releaseType: 'EP',
	},
	{
		title: 'After Hours',
		href: 'https://jackward.bandcamp.com/album/after-hours',
		image: '/artwork/after-hours.svg',
		releaseType: 'TRACK',
	},
	{
		title: 'Shared Room',
		href: 'https://jackward.bandcamp.com/album/shared-room',
		image: '/artwork/shared-room.svg',
		releaseType: 'ALBUM',
	},
	{
		title: 'Night Shift',
		href: 'https://jackward.bandcamp.com/album/night-shift',
		image: '/artwork/night-shift.svg',
		releaseType: 'EP',
	},
	{
		title: 'Two Hands',
		href: 'https://jackward.bandcamp.com/album/two-hands',
		image: '/artwork/two-hands.svg',
		releaseType: 'TRACK',
	},
	{
		title: 'Other Side',
		href: 'https://jackward.bandcamp.com/album/other-side',
		image: '/artwork/other-side.svg',
		releaseType: 'ALBUM',
	},
];
