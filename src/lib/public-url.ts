/** URL for a file in `public/`, including the GitHub Pages base path when set. */
export function publicUrl(path: string): string {
	const base = import.meta.env.BASE_URL;
	const prefix = base.endsWith('/') ? base : `${base}/`;
	return `${prefix}${path.replace(/^\//, '')}`;
}
