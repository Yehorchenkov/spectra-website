import { safeFetch } from '#lib/utils/apiHandler.js';

/**
 * Drop menu items hidden in the CMS ("Visible" unchecked).
 * Items without the flag (created before it existed) count as visible.
 * @template {{ enabled?: boolean | null }} T
 * @param {T[] | null | undefined} items
 * @returns {T[]}
 */
const visibleItems = (items) => (items || []).filter((item) => item?.enabled !== false);

/** @param {any} header */
const filterHeader = (header) =>
	header && {
		...header,
		navItems: visibleItems(header.navItems)
			.map((item) => ({ ...item, subItems: visibleItems(item.subItems) }))
			// a dropdown whose sub-items are all hidden would render as an empty group
			.filter((item) => item.type !== 'subData' || item.subItems.length > 0)
	};

/** @param {any} footer */
const filterFooter = (footer) =>
	footer && {
		...footer,
		quickLinks: visibleItems(footer.quickLinks),
		bottomLinks: visibleItems(footer.bottomLinks)
	};

export async function load({ locals }) {
	// safeFetch automatically handles API_BASE and returns null on error
	const [footerData, headerData] = await Promise.all([
		safeFetch('globals/footer'),
		safeFetch('globals/header')
	]);

	return {
		footerData: filterFooter(footerData),
		headerData: filterHeader(headerData),
		// CSP nonce for the inline theme script rendered by <ModeWatcher> (see hooks.server.js)
		cspNonce: locals.cspNonce
	};
}
