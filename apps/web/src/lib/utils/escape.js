/**
 * Escape a value for safe use in HTML text or a quoted HTML attribute.
 * @param {unknown} value
 * @returns {string}
 */
export function escapeHtml(value) {
	if (value === null || value === undefined) return '';
	return String(value).replace(
		/[&<>"']/g,
		(c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c
	);
}

const SAFE_SCHEMES = new Set(['http:', 'https:', 'mailto:', 'tel:']);

/**
 * Allow only relative URLs and http(s)/mailto/tel. Anything else (javascript:, data:, vbscript:, ...)
 * becomes '#'. The result still needs escapeHtml() before going into an attribute.
 * @param {unknown} value
 * @returns {string}
 */
export function sanitizeUrl(value) {
	if (typeof value !== 'string') return '#';
	const url = value.trim();
	if (!url) return '#';
	// Browsers ignore control chars and whitespace when parsing the scheme ("java\tscript:")
	// eslint-disable-next-line no-control-regex
	const normalized = url.replace(/[\u0000- \u007f-\u009f]/g, '');
	const scheme = normalized.match(/^([a-z][a-z0-9+.-]*):/i);
	if (!scheme) return url; // relative URL, path, fragment or query
	return SAFE_SCHEMES.has(scheme[0].toLowerCase()) ? url : '#';
}

/**
 * Coerce to a finite number for numeric attributes, or return the fallback.
 * @param {unknown} value
 * @param {number | string} [fallback]
 */
export function toNumber(value, fallback = '') {
	const n = Number(value);
	return Number.isFinite(n) ? n : fallback;
}
