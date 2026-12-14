import { readFile, writeFile } from 'node:fs/promises'
import type { CollectionBeforeOperationHook, CollectionConfig, GenerateImageName } from 'payload'
import { APIError } from 'payload'
import { InvalidSvgError, sanitizeSvg } from '@/utils/sanitizeSvg'
import { anyone } from '@/access/anyone'
import { isLoggedIn } from '@/access/isLoggedIn'
import AltTextInstructions from '@/components/AltTextInstructions'

const generateCustomName: GenerateImageName = ({ originalName, sizeName, extension }) => {
  const nameWithoutExtension = originalName.replace(/\.[^/.]+$/, '')

  // Return format: img10-thumbnail.jpg
  return `${nameWithoutExtension}-${sizeName}.${extension}`
}

/**
 * SVGs can carry scripts and external references. Sanitize every uploaded SVG before Payload
 * stores it (beforeOperation runs before the file is processed or written).
 */
const sanitizeSvgUpload: CollectionBeforeOperationHook = async ({ args, operation, req }) => {
  if (operation !== 'create' && operation !== 'update') return args

  const file = req.file
  if (!file) return args
  const isSvg = /svg/i.test(file.mimetype ?? '') || /\.svgz?$/i.test(file.name ?? '')
  if (!isSvg) return args

  if (/\.svgz$/i.test(file.name ?? '')) {
    throw new APIError(
      'Compressed SVG (.svgz) files are not supported. Upload a plain .svg file.',
      400,
      null,
      true,
    )
  }

  const source = file.tempFilePath
    ? await readFile(file.tempFilePath, 'utf8')
    : file.data.toString('utf8')

  let clean: string
  try {
    clean = sanitizeSvg(source)
  } catch (error) {
    if (error instanceof InvalidSvgError) throw new APIError(error.message, 400, null, true)
    throw error
  }

  const data = Buffer.from(clean, 'utf8')
  if (file.tempFilePath) await writeFile(file.tempFilePath, data)
  file.data = data
  file.size = data.length
  file.mimetype = 'image/svg+xml'
  return args
}

export const Media: CollectionConfig = {
  slug: 'media',
  folders: true,
  hooks: {
    beforeOperation: [sanitizeSvgUpload],
  },
  access: {
    read: anyone,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  fields: [
    {
      name: 'alt',
      label: 'Alt Text (Alternative Text) for images or description for other files',
      type: 'text',
      required: false,
      admin: {
        // @ts-expect-error Custom admin property
        description: AltTextInstructions,
        placeholder:
          'e.g., "Attendees networking at the Annual Conference" or "Speaker presenting on stage"',
      },
    },
  ],
  upload: {
    staticDir: 'media',
    imageSizes: [
      {
        name: 'thumbnail',
        width: 400,
        height: 400,
        position: 'centre',
        generateImageName: generateCustomName,
      },
      {
        name: 'card',
        width: 768,
        height: 512,
        position: 'centre',
        generateImageName: generateCustomName,
      },
      {
        name: 'large',
        width: 1920,
        height: undefined, // undefined = maintain original aspect ratio
        withoutEnlargement: true, // If image is smaller than 1920, don't stretch it
        generateImageName: generateCustomName,
      },
    ],
    adminThumbnail: 'thumbnail',
    // Allow-list only. No HTML/XML: files are served from the CMS (admin) origin, so a scriptable
    // upload would be stored XSS against admins. SVG is allowed because sanitizeSvgUpload strips
    // scripts and external references first. Existing files are not affected by this check.
    mimeTypes: [
      'image/svg+xml',
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/avif',
      'image/gif',
      'application/pdf',
    ],
    // Defence in depth, also for files uploaded before the sanitizer and allow-list existed.
    modifyResponseHeaders: ({ headers }) => {
      headers.set('X-Content-Type-Options', 'nosniff')
      const type = headers.get('Content-Type') ?? ''
      if (type.startsWith('image/svg')) {
        // Shown inline, but a directly opened SVG can't run scripts or load anything external
        headers.set(
          'Content-Security-Policy',
          "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox",
        )
      } else if (!type.startsWith('image/') && type !== 'application/pdf') {
        headers.set('Content-Disposition', 'attachment')
        headers.set('Content-Security-Policy', "default-src 'none'; sandbox")
      }
      return headers
    },
  },
}
