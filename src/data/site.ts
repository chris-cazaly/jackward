/** Placeholder video and profile URLs until the real destinations are supplied. */
export const featuredVideo = {
	youtubeId: 'placeholder',
	title: 'Jack Ward featured video',
	poster: '/video/featured-poster.svg',
} as const;

export const profiles = [
	{
		id: 'bandcamp',
		name: 'Bandcamp',
		href: 'https://jackward.bandcamp.com',
	},
	{
		id: 'soundcloud',
		name: 'SoundCloud',
		href: 'https://soundcloud.com/jackward',
	},
] as const;

export function youtubeWatchUrl(id: string): string {
	return `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;
}

export function youtubeEmbedUrl(id: string): string {
	return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1`;
}
