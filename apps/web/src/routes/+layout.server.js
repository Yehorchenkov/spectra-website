import { safeFetch } from '#lib/utils/apiHandler.js';

export async function load({ locals }) {
    // safeFetch automatically handles API_BASE and returns null on error
    const footerData = await safeFetch('globals/footer');
    const headerData = await safeFetch('globals/header');

    return {
        footerData,
        headerData,
        // CSP nonce for the inline theme script rendered by <ModeWatcher> (see hooks.server.js)
        cspNonce: locals.cspNonce,
    };
}