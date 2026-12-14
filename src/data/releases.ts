export interface Release {
	title: string;
	href: string;
	image: string;
}

/** Display order matches the Bandcamp artist page. */
export const releases: Release[] = [
	{
		title: 'Smooth Cream Pop',
		href: 'https://jack-ward.bandcamp.com/album/smooth-cream-pop',
		image: '/artwork/smooth-cream-pop.jpg',
	},
	{
		title: "I'm from the country",
		href: 'https://jack-ward.bandcamp.com/track/im-from-the-country',
		image: '/artwork/im-from-the-country.jpg',
	},
	{
		title: 'A Gift from Me to You',
		href: 'https://jack-ward.bandcamp.com/album/a-gift-from-me-to-you',
		image: '/artwork/a-gift-from-me-to-you.jpg',
	},
	{
		title: 'My Angel Rocks 4th & Back',
		href: 'https://jack-ward.bandcamp.com/track/my-angel-rocks-4th-back',
		image: '/artwork/my-angel-rocks-4th-back.jpg',
	},
	{
		title: 'Palmall',
		href: 'https://jack-ward.bandcamp.com/album/palmall',
		image: '/artwork/palmall.jpg',
	},
	{
		title: 'Witches Next Door',
		href: 'https://jack-ward.bandcamp.com/album/witches-next-door',
		image: '/artwork/witches-next-door.jpg',
	},
];
