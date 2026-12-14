import { convertLexicalToHTML, LinkHTMLConverter } from '@payloadcms/richtext-lexical/html';
import { escapeHtml, sanitizeUrl, toNumber } from '#lib/utils/escape.js';

const generateId = (text) => {
	return text
		.toLowerCase()
		.replace(/\s+/g, '-')
		.replace(/[^\w-]/g, '');
};

const extractTextFromChildren = (children) => {
	if (!children) return '';
	return children
		.map((child) => {
			if (child.text) return child.text;
			if (child.children) return extractTextFromChildren(child.children);
			return '';
		})
		.join('');
};

function mapCollectionToPath(collection, slug) {
	if (!slug) return '#';

	// Special case: pages collection
	if (collection === 'pages') {
		return slug === 'home' ? '/' : `/${slug}`;
	}

	// Convention: most collections use /{collection}/{slug}
	return `/${collection}/${slug}`;
}

function resolveInternalDocHref({ linkNode }) {
    const doc = linkNode?.fields?.doc;
    if (!doc) return '#';

    const collection = doc.relationTo;
    const value = doc.value;

    if (!value || typeof value !== 'object') return '#';

    // Upload collections (e.g. PDFs in media) have no slug – link to the file itself
    if (collection === 'media') {
        return value.url || '#';
    }

    const slug = value.slug;
    if (typeof slug !== 'string' || !slug.trim()) return '#';

    return mapCollectionToPath(collection, slug.trim());
}

export function extractHeadings(content) {
	if (!content?.root?.children) return [];

	const headings = [];

	const traverse = (nodes) => {
		for (const node of nodes) {
			if (node.type === 'heading') {
				const text = extractTextFromChildren(node.children);
				if (text) {
					headings.push({
						id: generateId(text),
						text,
						level: parseInt(node.tag?.replace('h', '') || '2')
					});
				}
			}
			if (node.children) {
				traverse(node.children);
			}
		}
	};

	traverse(content.root.children);
	return headings;
}

const ALLOWED_HEADING_TAGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6']);

const INLINE_IMAGE_WIDTH_CLASSES = {
	'1/4': 'w-1/4',
	'1/3': 'w-1/3',
	'1/2': 'w-1/2',
	'2/3': 'w-2/3',
	full: 'w-full'
};

/** Escaped, scheme-checked URL for an attribute. */
const safeAttrUrl = (url) => escapeHtml(sanitizeUrl(url));

// Every CMS value that goes into the HTML below must be escaped: the result is rendered with {@html}.
export function convertContentToHTML(content) {
	const htmlConverters = ({ defaultConverters }) => ({
		...defaultConverters,
		// Payload's link converter escapes the href and drops unsafe schemes (javascript:, data:, ...)
		...LinkHTMLConverter({ internalDocToHref: resolveInternalDocHref }),
		heading: ({ node, nodesToHTML, providedStyleTag }) => {
			const id = generateId(extractTextFromChildren(node.children));
			const tag = ALLOWED_HEADING_TAGS.has(node.tag) ? node.tag : 'h2';
			// nodesToHTML runs the default (escaping) text converter on the children
			const childrenHTML = nodesToHTML({ nodes: node.children ?? [] }).join('');
			return `<${tag}${providedStyleTag ?? ''} id="${escapeHtml(id)}">${childrenHTML}</${tag}>`;
		},
		blocks: {
			inlineImage: ({ node }) => {
				const image = node.fields?.image;
				if (!image || typeof image !== 'object') return '';

				const imagePosition = node.fields.imagePosition === 'right' ? 'right' : 'left';
				const floatClass = imagePosition === 'right' ? 'float-right' : 'float-left';
				const marginClass = imagePosition === 'right' ? 'ml-6' : 'mr-8';
				const widthClass = INLINE_IMAGE_WIDTH_CLASSES[node.fields.imageWidth] || 'w-1/3';
				const imgClasses = `${floatClass} object-cover ${widthClass} ${marginClass}`;

				const src = safeAttrUrl(image.sizes?.large?.url || image.url);
				const alt = escapeHtml(image.alt || '');

				return `<img class="rounded shadow ${imgClasses}" src="${src}" alt="${alt}" loading="lazy" />`;
			},
			imageGallery: ({ node }) => {
				const images = (node.fields?.images ?? [])
					.filter((image) => image && typeof image === 'object')
					.map((image) => {
						const lightboxSrc = safeAttrUrl(image.sizes?.large?.url || image.url);
						const lightboxWidth = toNumber(image.sizes?.large?.width ?? image.width);
						const lightboxHeight = toNumber(image.sizes?.large?.height ?? image.height);
						const thumbSrc = safeAttrUrl(image.sizes?.thumbnail?.url || image.url);
						const alt = escapeHtml(image.alt || '');

						return `<a
                            href="${lightboxSrc}"
                            data-pswp-width="${lightboxWidth}"
                            data-pswp-height="${lightboxHeight}"
                            target="_blank"
                            rel="noopener"
                            class="block shrink-0 no-underline-link"
                        >
                        <img
                            class="object-cover w-full rounded shadow"
                            src="${thumbSrc}"
                            alt="${alt}"
                            loading="lazy"
                        />
                    </a>`;
					})
					.join('');

				return `
                    <div class="w-full flex justify-center">
                        <div class="flex flex-nowrap overflow-x-auto gap-4 pswp-gallery" data-pswp-gallery style="scrollbar-width: thin;">
                            ${images}
                        </div>
                    </div>
                `;
			}
		}
	});

	return convertLexicalToHTML({
		converters: htmlConverters,
		data: content
	});
}
