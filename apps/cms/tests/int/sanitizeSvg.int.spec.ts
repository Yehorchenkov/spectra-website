import { describe, expect, it } from 'vitest'
import { InvalidSvgError, sanitizeSvg } from '@/utils/sanitizeSvg'

const wrap = (inner: string, attrs = '') =>
  `<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 10 10"${attrs}>${inner}</svg>`

describe('sanitizeSvg', () => {
  it('keeps ordinary artwork', () => {
    const out = sanitizeSvg(
      wrap(
        '<defs><linearGradient id="g"><stop offset="0" stop-color="#f00"/></linearGradient></defs>' +
          '<style>.a{fill:url(#g)}</style><g class="a"><path d="M0 0h10v10z"/><use href="#g"/></g>',
      ),
    )
    expect(out).toMatch(/^<svg[^>]+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/)
    expect(out).toContain('<path d="M0 0h10v10z"')
    expect(out).toContain('linearGradient')
    expect(out).toContain('fill:url(#g)')
    expect(out).toContain('href="#g"')
  })

  it.each([
    ['script element', wrap('<script>alert(1)</script><rect width="1" height="1"/>')],
    [
      'event handler',
      wrap('<rect width="1" height="1" onclick="alert(1)"/>', ' onload="alert(1)"'),
    ],
    ['javascript link', wrap('<a href="javascript:alert(1)"><rect width="1" height="1"/></a>')],
    ['xlink javascript', wrap('<a xlink:href="javascript:alert(1)"><text>x</text></a>')],
    [
      'foreignObject html',
      wrap(
        '<foreignObject><iframe src="javascript:alert(1)"></iframe><img src=x onerror="alert(1)"/></foreignObject>',
      ),
    ],
    [
      'animate to javascript',
      wrap('<a><animate attributeName="href" values="javascript:alert(1)"/><text>x</text></a>'),
    ],
    ['set onload', wrap('<set attributeName="onload" to="alert(1)"/>')],
  ])('removes %s', (_name, input) => {
    const out = sanitizeSvg(input)
    expect(out).not.toMatch(/<script|onload|onclick|onerror|javascript:|foreignObject|<iframe/i)
  })

  it('drops external references', () => {
    const out = sanitizeSvg(
      wrap(
        '<image href="https://evil.example/track.png"/><use xlink:href="https://evil.example/x.svg#a"/>' +
          '<style>@import url(https://evil.example/a.css);</style><rect style="fill:url(https://evil.example/p)"/>',
      ),
    )
    expect(out).not.toContain('evil.example')
  })

  it('rejects files that are not SVG', () => {
    expect(() => sanitizeSvg('<html><body><script>alert(1)</script></body></html>')).toThrow(
      InvalidSvgError,
    )
    expect(() => sanitizeSvg('not an image')).toThrow(InvalidSvgError)
  })
})
