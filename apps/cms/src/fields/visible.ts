import type { CheckboxField } from 'payload'

/**
 * "Visible" toggle for menu items. Unchecked items stay in the CMS
 * but are filtered out by the frontend.
 */
export const visibleField = (overrides: Partial<CheckboxField> = {}): CheckboxField => ({
  name: 'enabled',
  label: 'Visible',
  type: 'checkbox',
  defaultValue: true,
  ...overrides,
  admin: {
    description: 'Uncheck to hide this item on the website without deleting it',
    ...overrides.admin,
  },
})
