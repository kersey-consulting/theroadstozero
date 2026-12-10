import { defineType, defineField } from 'sanity';

export default defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  fields: [
    defineField({
      name: 'businessName',
      title: 'Business Name',
      type: 'string',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'logo',
      title: 'Logo',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'goldLogo',
      title: 'Gold Logo',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'phone',
      title: 'Phone Number',
      type: 'string',
      description:
        'Appointments are booked by call or text to this number. Must be able to receive text messages. Without it, the Appointments page points visitors to the contact form instead.',
    }),
    defineField({
      name: 'email',
      title: 'Email',
      type: 'string',
    }),
    defineField({
      name: 'ogImage',
      title: 'Default Social Share Image',
      type: 'image',
      description:
        'Used when a page is shared and has no share image of its own and no main image. Ideally 1200x630. Falls back to the logo on the brand background.',
    }),
    defineField({
      name: 'address',
      title: 'Street Address',
      description:
        'Used for the LocalBusiness structured data Google reads for local search. The studio is in a private home, so leave Street Address and ZIP Code empty: City and State alone are enough for local search. Keep it consistent with the Google Business Profile listing.',
      type: 'object',
      options: { collapsible: true, collapsed: true },
      fields: [
        defineField({
          name: 'streetAddress',
          title: 'Street Address',
          type: 'string',
          description: 'Leave empty to keep the address private. If filled in, it is published in the page markup on every page.',
        }),
        defineField({ name: 'addressLocality', title: 'City', type: 'string' }),
        defineField({ name: 'addressRegion', title: 'State', type: 'string', description: 'Two-letter code, e.g. "UT"' }),
        defineField({ name: 'postalCode', title: 'ZIP Code', type: 'string' }),
        defineField({
          name: 'addressCountry',
          title: 'Country',
          type: 'string',
          description: 'Two-letter code, e.g. "US"',
          initialValue: 'US',
        }),
      ],
    }),
    defineField({
      name: 'geo',
      title: 'Map Coordinates',
      description:
        'Latitude/longitude of the studio. Leave empty while the studio is in a private home: coordinates pinpoint the address as precisely as a street address.',
      type: 'object',
      options: { collapsible: true, collapsed: true },
      fields: [
        defineField({ name: 'latitude', title: 'Latitude', type: 'number' }),
        defineField({ name: 'longitude', title: 'Longitude', type: 'number' }),
      ],
    }),
    defineField({
      name: 'mapUrl',
      title: 'Google Maps Link',
      type: 'url',
      description: 'Link to the business on Google Maps. Leave empty while the studio is in a private home.',
    }),
    defineField({
      name: 'hoursDescription',
      title: 'Hours',
      type: 'string',
      description: 'Plain-language opening hours, e.g. "By Appointment Only".',
    }),
    defineField({
      name: 'areaServed',
      title: 'Areas Served',
      type: 'array',
      of: [{ type: 'string' }],
      description:
        'Places the concierge/mobile service covers, e.g. "Utah", "Ogden", "Salt Lake City". Listed in structured data so search engines understand the service radius.',
    }),
    defineField({
      name: 'priceRange',
      title: 'Price Range',
      type: 'string',
      description: 'Google\'s relative price indicator — one to four dollar signs, e.g. "$$".',
      validation: (r) => r.regex(/^\${1,4}$/, { name: 'one to four dollar signs' }).warning(),
    }),
    defineField({
      name: 'socialLinks',
      title: 'Social Media Links',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'platform',
              title: 'Platform',
              type: 'string',
              options: {
                list: [
                  { title: 'Facebook', value: 'facebook' },
                  { title: 'Instagram', value: 'instagram' },
                  { title: 'YouTube', value: 'youtube' },
                  { title: 'TikTok', value: 'tiktok' },
                ],
              },
            }),
            defineField({
              name: 'url',
              title: 'URL',
              type: 'url',
            }),
          ],
        },
      ],
    }),
    defineField({
      name: 'homeServiceCategories',
      title: 'Homepage Service Categories',
      description: 'Select and order the service categories shown on the homepage cards.',
      type: 'array',
      of: [{ type: 'reference', to: [{ type: 'serviceCategory' }] }],
    }),
  ],
  preview: {
    select: { title: 'businessName' },
  },
});
