// import { json } from '@sveltejs/kit';
import { ofetch } from 'ofetch';
import qs from 'qs';
import { API_BASE } from '#lib/config/backendApi.js';

/**
 * Create a pre-configured fetch instance.
 * - Base URL set automatically
 * - Retries failed requests 1 time by default
 * - Throws automatically on 4xx/5xx errors
 */
const api = ofetch.create({
	baseURL: API_BASE,
	retry: 1,
	headers: {
		'Content-Type': 'application/json'
	},
    // Optional: Global error logger
	async onResponseError({ request, response }) {
		console.error(`[API Error] ${request}`, response.status, response.statusText);
	}
});

const MAX_PAGE = 1000;
// IDs, slugs and select-option values; nothing that could carry operators or nested objects
const SAFE_FILTER_VALUE = /^[\w.-]{1,100}$/;

/**
 * Read the list-page parameters the UI actually produces from a visitor's URL. Everything
 * else in the query string is ignored, so visitors can't send arbitrary where/depth/limit/
 * select/joins/pagination options to the CMS.
 *
 * Supported: ?page=N, ?sort=<one of sorts>, ?where[<field>][equals]=<value>,
 * ?where[<field>][exists]=true|false for each field in `filters`.
 *
 * @param {URLSearchParams} searchParams
 * @param {{ filters?: string[], sorts?: string[], defaultSort?: string }} [options]
 * @returns {{ page?: number, sort?: string, where: Record<string, Record<string, string>> }}
 */
export function pickListParams(searchParams, { filters = [], sorts = [], defaultSort } = {}) {
	const pageNum = Number.parseInt(searchParams.get('page') ?? '', 10);
	const page = Number.isInteger(pageNum) && pageNum >= 1 && pageNum <= MAX_PAGE ? pageNum : undefined;

	const requestedSort = searchParams.get('sort');
	const sort = requestedSort && sorts.includes(requestedSort) ? requestedSort : defaultSort;

	/** @type {Record<string, Record<string, string>>} */
	const where = {};
	for (const field of filters) {
		const equals = searchParams.get(`where[${field}][equals]`);
		const exists = searchParams.get(`where[${field}][exists]`);
		if (equals && SAFE_FILTER_VALUE.test(equals)) {
			where[field] = { equals };
		} else if (exists === 'true' || exists === 'false') {
			where[field] = { exists };
		}
	}

	return { page, sort, where };
}

/**
 * Helper to build complex query strings using 'qs'.
 * Handles nested 'where' filters and 'select' arrays automatically.
 * Only pass values built in code or validated with pickListParams() — never raw visitor input.
 */
export function buildQuery({ page, limit, select = [], sort, where = {} } = {}) {
    const selectObj = {};
    if (Array.isArray(select)) {
        select.forEach(field => selectObj[field] = 'true');
    }

    const queryObj = {
        ...(page && { page }),
        ...(limit && { limit }),
        ...(sort && { sort }),
        ...(Object.keys(selectObj).length > 0 && { select: selectObj }),
        where
    };

    return qs.stringify(queryObj, { 
        encode: true, 
        skipNulls: true,
        arrayFormat: 'brackets' 
    });
}


/**
 * Helper for selection only (dropdowns, etc)
 */
export function buildSelectQuery(fields = [], limit = 100) {
	return buildQuery({ select: fields, limit });
}

/**
 * Safely fetches data from an endpoint. 
 * Returns null instead of throwing an error if the request fails.
 */
export async function safeFetch(endpoint, queryParams = '') {
	try {
        const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
        // api() automatically handles the base URL
		return await api(cleanEndpoint + (queryParams ? `?${queryParams}` : ''));
	} catch {
        // Error is already logged by onResponseError above
		return null;
	}
}