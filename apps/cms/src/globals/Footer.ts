import { GlobalConfig } from 'payload'
import { anyone } from '@/access/anyone'
import { isLoggedIn } from '@/access/isLoggedIn'
import { validateUrl } from '@/utils/utils'
import { link } from '@/fields/link'
import { visibleField } from '@/fields/visible'

export const Footer: GlobalConfig = {
  slug: 'footer',
  access: {
    read: anyone,
    update: isLoggedIn,
  },
  fields: [
    // Brand Section
    {
      name: 'brandDescription',
      type: 'textarea',
      required: true,
      admin: {
        description: 'Short description displayed below the logo',
      },
    },
    // Quick Links
    {
      name: 'quickLinks',
      type: 'array',
      label: 'Quick Links',
      fields: [
        link(),
        visibleField(),
      ],
    },
    // Contact Info
    {
      name: 'contact',
      type: 'group',
      fields: [
        {
          name: 'email',
          type: 'email',
          required: true,
        },
        {
          name: 'location',
          type: 'text',
          required: true,
        },
      ],
    },
    // Social Links
    {
      name: 'socialLinks',
      type: 'array',
      label: 'Social Links',
      fields: [
        {
          name: 'platform',
          type: 'relationship',
          relationTo: 'socialPlatforms',
          required: true,
        },
        {
          name: 'url',
          type: 'text',
          required: true,
          admin: {
            description: 'The full URL to the profile.',
          },
          validate: validateUrl,
        },
      ],
    },
    // Bottom Bar
    {
      name: 'copyrightText',
      type: 'text',
      admin: {
        description: 'Copyright holder name (year is auto-generated)',
      },
    },
    {
      name: 'bottomLinks',
      type: 'array',
      label: 'Bottom Links',
      fields: [
        link(),
        visibleField(),
      ],
    },
  ],
}
