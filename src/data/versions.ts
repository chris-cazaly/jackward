/** Add an entry here to extend the version switcher. */
export const designVersions = [
	{ id: 'v1', label: 'v1', name: 'Version 1' },
	{ id: 'v2', label: 'v2', name: 'Version 2' },
] as const;

export type DesignVersion = (typeof designVersions)[number]['id'];

export const defaultDesignVersion: DesignVersion = 'v1';

/** Set on <html>. Scope experimental CSS to html[data-design-version='v2']. */
export const designVersionAttribute = 'data-design-version';
