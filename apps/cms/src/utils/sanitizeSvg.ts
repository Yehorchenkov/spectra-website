import createDOMPurify from 'dompurify'
import { JSDOM } from 'jsdom'

const SVG_NS = 'http://www.w3.org/2000/svg'

// Attributes that point somewhere. Only same-document fragments (#id) and embedded raster
// images are kept, so a sanitized SVG cannot load or navigate to anything external.
const URL_ATTRIBUTES = new Set(['href', 'xlink:href', 'src'])
const SAFE_URL = /^(#|data:image\/(png|jpe?g|gif|webp|avif);base64,)/i

let purifier: ReturnType<typeof createDOMPurify> | null = null
let jsdomWindow: JSDOM['window'] | null = null

function getPurifier() {
  if (purifier && jsdomWindow) return { purify: purifier, window: jsdomWindow }

  jsdomWindow = new JSDOM('').window
  purifier = createDOMPurify(jsdomWindow as unknown as Parameters<typeof createDOMPurify>[0])

  purifier.addHook('uponSanitizeAttribute', (_node, data) => {
    const name = data.attrName.toLowerCase()
    if (URL_ATTRIBUTES.has(name) && !SAFE_URL.test(data.attrValue.trim())) {
      data.keepAttr = false
    }
    // CSS can also fetch external resources: url(http...) / @import
    if (name === 'style' && /url\s*\(\s*['"]?\s*(?!#|data:image\/)|@import/i.test(data.attrValue)) {
      data.keepAttr = false
    }
  })
  purifier.addHook('uponSanitizeElement', (node, data) => {
    if (
      data.tagName === 'style' &&
      /url\s*\(\s*['"]?\s*(?!#|data:image\/)|@import/i.test(node.textContent ?? '')
    ) {
      node.textContent = ''
    }
  })

  return { purify: purifier, window: jsdomWindow }
}

export class InvalidSvgError extends Error {}

/**
 * Remove everything scriptable or external from an SVG document: <script>, event handler
 * attributes, <foreignObject> (embedded HTML), javascript:/external links, external CSS.
 * Throws InvalidSvgError if the input isn't an SVG document.
 */
export function sanitizeSvg(input: string): string {
  const { purify, window } = getPurifier()

  const fragment = purify.sanitize(input, {
    USE_PROFILES: { svg: true, svgFilters: true },
    // <use> is common in exported artwork; its href is limited to #fragments by the hook above
    ADD_TAGS: ['use'],
    FORBID_TAGS: ['foreignObject', 'script', 'iframe', 'embed', 'object', 'a'],
    // <a> is dropped but its children (the artwork) are kept
    KEEP_CONTENT: true,
    RETURN_DOM_FRAGMENT: true,
  })

  const svg = Array.from(fragment?.childNodes ?? []).find(
    (node) => node.nodeType === 1 && (node as Element).localName === 'svg',
  ) as Element | undefined
  if (!svg) throw new InvalidSvgError('The file is not a valid SVG image.')

  // Serialise as standalone XML so the file still opens as an image
  if (!svg.getAttribute('xmlns')) svg.setAttribute('xmlns', SVG_NS)
  return new window.XMLSerializer().serializeToString(svg)
}
