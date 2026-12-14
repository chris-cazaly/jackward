export interface Release {
	title: string;
	href: string;
	image: string;
}

/** Display order is the array order. Titles, artwork, and URLs are placeholders. */
export const releases: Release[] = [
	{
		title: 'First Light',
		href: 'https://jackward.bandcamp.com/album/first-light',
		image: '/artwork/first-light.svg',
	},
	{
		title: 'North Road',
		href: 'https://jackward.bandcamp.com/album/north-road',
		image: '/artwork/north-road.svg',
	},
	{
		title: 'East Lane',
		href: 'https://jackward.bandcamp.com/album/east-lane',
		image: '/artwork/east-lane.svg',
	},
	{
		title: 'Soft Alarm',
		href: 'https://jackward.bandcamp.com/album/soft-alarm',
		image: '/artwork/soft-alarm.svg',
	},
	{
		title: 'Open Window',
		href: 'https://jackward.bandcamp.com/album/open-window',
		image: '/artwork/open-window.svg',
	},
	{
		title: 'Half Past',
		href: 'https://jackward.bandcamp.com/album/half-past',
		image: '/artwork/half-past.svg',
	},
];
