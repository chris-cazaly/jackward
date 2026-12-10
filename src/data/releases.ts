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
		title: 'Low Tide',
		href: 'https://soundcloud.com/jackward/sets/low-tide',
		image: '/artwork/low-tide.svg',
	},
	{
		title: 'After Hours',
		href: 'https://jackward.bandcamp.com/album/after-hours',
		image: '/artwork/after-hours.svg',
	},
];
