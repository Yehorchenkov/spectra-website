import { dev } from '$app/env';

/** Headers sent with every response rendered by SvelteKit. */
const SECURITY_HEADERS = {
	'X-Content-Type-Options': 'nosniff',
	'X-Frame-Options': 'SAMEORIGIN',
	'Referrer-Policy': 'strict-origin-when-cross-origin',
	'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
	'Cross-Origin-Opener-Policy': 'same-origin'
};

/** @type {import('@sveltejs/kit').Handle} */
export async function handle({ event, resolve }) {
	// Per-request nonce for inline scripts SvelteKit doesn't hash itself (mode-watcher's theme script).
	// Hex, because mode-watcher writes it as an unquoted attribute value.
	const nonce = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
		b.toString(16).padStart(2, '0')
	).join('');
	event.locals.cspNonce = nonce;

	const response = await resolve(event);

	for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
		if (!response.headers.has(name)) response.headers.set(name, value);
	}
	if (!dev) {
		response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
	}

	// The CSP itself comes from the `csp` option in vite.config.js; allow our nonce in script-src.
	const csp = response.headers.get('Content-Security-Policy');
	if (csp) {
		response.headers.set(
			'Content-Security-Policy',
			csp.replace(/(^|;\s*)script-src\s/, `$1script-src 'nonce-${nonce}' `)
		);
	}

	return response;
}
