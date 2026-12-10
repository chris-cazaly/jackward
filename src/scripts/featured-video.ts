let started = false;

export function initFeaturedVideo(): void {
	if (started) return;

	const root = document.querySelector<HTMLElement>('[data-featured-video]');
	const playLink = root?.querySelector<HTMLAnchorElement>('a');
	if (!root || !playLink) return;

	started = true;
	const embedUrl = root.dataset.embedUrl;
	const videoTitle = root.dataset.videoTitle ?? 'Featured video';
	if (!embedUrl) return;

	playLink.addEventListener('click', (event) => {
		event.preventDefault();
		const iframe = document.createElement('iframe');
		iframe.src = embedUrl;
		iframe.title = videoTitle;
		iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
		iframe.allowFullscreen = true;
		iframe.tabIndex = 0;
		root.replaceChildren(iframe);
		iframe.focus();
	});
}
