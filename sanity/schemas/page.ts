import { defineType, defineField, defineArrayMember } from 'sanity';

// Rich text for the CTA blurb. Deliberately narrow: CtaSection renders a
// centred paragraph inside a card, so headings would compete with the section
// title, and these are the only marks PortableInline.astro has a renderer for.
const ctaContent = {
  type: 'block',
  styles: [{ title: 'Normal', value: 'normal' }],
  lists: [{ title: 'Bullet', value: 'bullet' }],
  marks: {
    decorators: [
      { title: 'Bold', value: 'strong' },
      { title: 'Italic', value: 'em' },
    ],
    annotations: [
      {
        name: 'link',
        type: 'object',
        title: 'Link',
        fields: [
          defineField({
            name: 'href',
            title: 'URL',
            type: 'url',
            description: 'A full URL, a path on this site such as /contact, or a mailto: / tel: address.',
            validation: (r) => r.required().uri({ allowRelative: true, scheme: ['http', 'https', 'mailto', 'tel'] }),
          }),
        ],
      },
    ],
  },
};

const sectionAction = {
  type: 'object',
  fields: [
    defineField({ name: 'label', title: 'Label', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'href', title: 'Href', type: 'string', validation: (r) => r.required() }),
  ],
};

const simpleCard = {
  type: 'object',
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'description', title: 'Description', type: 'text', rows: 3 }),
  ],
};

const imageShowcaseItem = {
  type: 'object',
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string' }),
    defineField({ name: 'content', title: 'Content', type: 'array', of: [{ type: 'block' }] }),
    defineField({
      name: 'image',
      title: 'Image',
      type: 'image',
      options: { hotspot: true },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'alt', title: 'Alt Text', type: 'string' }),
  ],
};

const reviewItem = {
  type: 'object',
  fields: [
    defineField({ name: 'reviewerName', title: 'Reviewer Name', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'reviewerMeta', title: 'Reviewer Meta', type: 'string' }),
    defineField({
      name: 'rating',
      title: 'Rating',
      type: 'number',
      initialValue: 5,
      options: {
        list: [
          { title: '1 star', value: 1 },
          { title: '2 stars', value: 2 },
          { title: '3 stars', value: 3 },
          { title: '4 stars', value: 4 },
          { title: '5 stars', value: 5 },
        ],
      },
      validation: (r) => r.required().min(1).max(5),
    }),
    defineField({ name: 'reviewText', title: 'Review Text', type: 'text', rows: 5, validation: (r) => r.required() }),
    defineField({ name: 'reviewDate', title: 'Review Date', type: 'date' }),
    defineField({ name: 'sourceLabel', title: 'Source Label', type: 'string' }),
    defineField({ name: 'sourceUrl', title: 'Source URL', type: 'url' }),
  ],
};

const withUntitled = (value?: string) => value || 'Untitled section';
const withCount = (label: string, count?: number) => `${count ?? 0} ${label}${count === 1 ? '' : 's'}`;

const faqItem = {
  type: 'object',
  fields: [
    defineField({ name: 'question', title: 'Question', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'answer', title: 'Answer', type: 'array', of: [{ type: 'block' }], validation: (r) => r.required() }),
  ],
};

export default defineType({
  name: 'page',
  title: 'Page',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'body',
      title: 'Body Content',
      type: 'array',
      of: [
        { type: 'block' },
        {
          type: 'image',
          options: { hotspot: true },
          fields: [
            defineField({
              name: 'alt',
              title: 'Alt Text',
              type: 'string',
            }),
          ],
        },
      ],
    }),
    defineField({
      name: 'sections',
      title: 'Sections',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'heroSection',
          title: 'Hero Section',
          type: 'object',
          fields: [
            defineField({ name: 'id', title: 'Anchor ID', type: 'string', description: 'Optional. Sets the HTML id attribute on the outermost wrapper of this section for in-page anchor links (e.g. id "pricing" links via #pricing).' }),
            defineField({ name: 'eyebrow', title: 'Eyebrow', type: 'string' }),
            defineField({ name: 'title', title: 'Title', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'content', title: 'Content', type: 'array', of: [{ type: 'block' }] }),
            defineField({ name: 'image', title: 'Foreground Image', type: 'image', options: { hotspot: true } }),
            defineField({ name: 'imageShadow', title: 'Image Shadow', type: 'boolean', initialValue: true }),
            defineField({
              name: 'imageMaxWidth',
              title: 'Image Max Width',
              type: 'string',
              description: 'Optional CSS width value like 380px, 520px, min(100%, 380px), or 100%.',
            }),
            defineField({
              name: 'imagePosition',
              title: 'Image Position',
              type: 'string',
              initialValue: 'right',
              options: {
                list: [
                  { title: 'Right', value: 'right' },
                  { title: 'Left', value: 'left' },
                ],
                layout: 'radio',
              },
            }),
            defineField({ name: 'backgroundImage', title: 'Background Image', type: 'image', options: { hotspot: true } }),
            defineField({ name: 'actions', title: 'Actions', type: 'array', of: [sectionAction] }),
          ],
          preview: {
            select: { title: 'title', eyebrow: 'eyebrow' },
            prepare: ({ title, eyebrow }) => ({ title: 'Hero Section', subtitle: withUntitled(title || eyebrow) }),
          },
        }),
        defineArrayMember({
          name: 'richTextSection',
          title: 'Rich Text Section',
          type: 'object',
          fields: [
            defineField({ name: 'id', title: 'Anchor ID', type: 'string', description: 'Optional. Sets the HTML id attribute on the outermost wrapper of this section for in-page anchor links (e.g. id "pricing" links via #pricing).' }),
            defineField({ name: 'title', title: 'Title', type: 'string' }),
            defineField({ name: 'content', title: 'Content', type: 'array', of: [{ type: 'block' }] }),
          ],
          preview: {
            select: { title: 'title' },
            prepare: ({ title }) => ({ title: 'Rich Text Section', subtitle: withUntitled(title) }),
          },
        }),
        defineArrayMember({
          name: 'cardsSection',
          title: 'Cards Section',
          type: 'object',
          fields: [
            defineField({ name: 'id', title: 'Anchor ID', type: 'string', description: 'Optional. Sets the HTML id attribute on the outermost wrapper of this section for in-page anchor links (e.g. id "pricing" links via #pricing).' }),
            defineField({ name: 'title', title: 'Title', type: 'string' }),
            defineField({ name: 'intro', title: 'Intro', type: 'text', rows: 3 }),
            defineField({
              name: 'maxCardsPerRow',
              title: 'Max Cards Per Row',
              type: 'number',
              initialValue: 4,
              options: {
                list: [
                  { title: '1', value: 1 },
                  { title: '2', value: 2 },
                  { title: '3', value: 3 },
                  { title: '4', value: 4 },
                ],
                layout: 'radio',
              },
              validation: (r) => r.min(1).max(4),
            }),
            defineField({ name: 'cards', title: 'Cards', type: 'array', of: [simpleCard] }),
          ],
          preview: {
            select: { title: 'title', cards: 'cards' },
            prepare: ({ title, cards }) => ({ title: 'Cards Section', subtitle: title || withCount('card', cards?.length) }),
          },
        }),
        defineArrayMember({
          name: 'featuredServiceCategoriesSection',
          title: 'Featured Service Categories Section',
          type: 'object',
          fields: [
            defineField({ name: 'id', title: 'Anchor ID', type: 'string', description: 'Optional. Sets the HTML id attribute on the outermost wrapper of this section for in-page anchor links (e.g. id "pricing" links via #pricing).' }),
            defineField({ name: 'title', title: 'Title', type: 'string' }),
            defineField({ name: 'intro', title: 'Intro', type: 'text', rows: 3 }),
            defineField({
              name: 'categories',
              title: 'Featured Categories',
              type: 'array',
              of: [{ type: 'reference', to: [{ type: 'serviceCategory' }] }],
              validation: (r) => r.min(1),
            }),
          ],
          preview: {
            select: { title: 'title', categories: 'categories' },
            prepare: ({ title, categories }) => ({ title: 'Featured Service Categories Section', subtitle: title || withCount('category', categories?.length) }),
          },
        }),
        defineArrayMember({
          name: 'serviceListSection',
          title: 'Service List Section',
          type: 'object',
          fields: [
            defineField({ name: 'id', title: 'Anchor ID', type: 'string', description: 'Optional. Sets the HTML id attribute on the outermost wrapper of this section for in-page anchor links (e.g. id "pricing" links via #pricing).' }),
            defineField({ name: 'title', title: 'Title', type: 'string' }),
            defineField({ name: 'intro', title: 'Intro', type: 'text', rows: 3 }),
            defineField({
              name: 'services',
              title: 'Services',
              type: 'array',
              of: [{ type: 'reference', to: [{ type: 'service' }] }],
              validation: (r) => r.min(1),
            }),
          ],
          preview: {
            select: { title: 'title', services: 'services' },
            prepare: ({ title, services }) => ({ title: 'Service List Section', subtitle: title || withCount('service', services?.length) }),
          },
        }),
        defineArrayMember({
          name: 'staffSection',
          title: 'Staff Section',
          type: 'object',
          fields: [
            defineField({ name: 'id', title: 'Anchor ID', type: 'string', description: 'Optional. Sets the HTML id attribute on the outermost wrapper of this section for in-page anchor links (e.g. id "pricing" links via #pricing).' }),
            defineField({ name: 'title', title: 'Title', type: 'string' }),
            defineField({ name: 'intro', title: 'Intro', type: 'text', rows: 3 }),
            defineField({
              name: 'staffMembers',
              title: 'Staff Members',
              type: 'array',
              of: [{ type: 'reference', to: [{ type: 'staffMember' }] }],
            }),
          ],
          preview: {
            select: { title: 'title', staffMembers: 'staffMembers' },
            prepare: ({ title, staffMembers }) => ({ title: 'Staff Section', subtitle: title || withCount('staff member', staffMembers?.length) }),
          },
        }),
        defineArrayMember({
          name: 'tagListSection',
          title: 'Tag List Section',
          type: 'object',
          fields: [
            defineField({ name: 'id', title: 'Anchor ID', type: 'string', description: 'Optional. Sets the HTML id attribute on the outermost wrapper of this section for in-page anchor links (e.g. id "pricing" links via #pricing).' }),
            defineField({ name: 'title', title: 'Title', type: 'string' }),
            defineField({ name: 'intro', title: 'Intro', type: 'text', rows: 3 }),
            defineField({ name: 'tags', title: 'Tags', type: 'array', of: [{ type: 'string' }] }),
          ],
          preview: {
            select: { title: 'title', tags: 'tags' },
            prepare: ({ title, tags }) => ({ title: 'Tag List Section', subtitle: title || withCount('tag', tags?.length) }),
          },
        }),
        defineArrayMember({
          name: 'splitContentSection',
          title: 'Split Content Section',
          type: 'object',
          fields: [
            defineField({ name: 'id', title: 'Anchor ID', type: 'string', description: 'Optional. Sets the HTML id attribute on the outermost wrapper of this section for in-page anchor links (e.g. id "pricing" links via #pricing).' }),
            defineField({ name: 'eyebrow', title: 'Eyebrow', type: 'string' }),
            defineField({ name: 'title', title: 'Title', type: 'string' }),
            defineField({ name: 'content', title: 'Content', type: 'array', of: [{ type: 'block' }] }),
            defineField({ name: 'image', title: 'Image', type: 'image', options: { hotspot: true } }),
            defineField({
              name: 'imagePosition',
              title: 'Image Position',
              type: 'string',
              initialValue: 'right',
              options: {
                list: [
                  { title: 'Right', value: 'right' },
                  { title: 'Left', value: 'left' },
                ],
                layout: 'radio',
              },
            }),
            defineField({ name: 'actions', title: 'Actions', type: 'array', of: [sectionAction] }),
          ],
          preview: {
            select: { title: 'title', eyebrow: 'eyebrow' },
            prepare: ({ title, eyebrow }) => ({ title: 'Split Content Section', subtitle: withUntitled(title || eyebrow) }),
          },
        }),
        defineArrayMember({
          name: 'ctaSection',
          title: 'CTA Section',
          type: 'object',
          fields: [
            defineField({ name: 'id', title: 'Anchor ID', type: 'string', description: 'Optional. Sets the HTML id attribute on the outermost wrapper of this section for in-page anchor links (e.g. id "pricing" links via #pricing).' }),
            defineField({ name: 'title', title: 'Title', type: 'string' }),
            defineField({ name: 'content', title: 'Text', type: 'array', of: [ctaContent] }),
            defineField({ name: 'actions', title: 'Actions', type: 'array', of: [sectionAction] }),
          ],
          preview: {
            select: { title: 'title', actions: 'actions' },
            prepare: ({ title, actions }) => ({ title: 'CTA Section', subtitle: title || withCount('action', actions?.length) }),
          },
        }),
        defineArrayMember({
          name: 'reviewsSection',
          title: 'Reviews Section',
          type: 'object',
          fields: [
            defineField({ name: 'id', title: 'Anchor ID', type: 'string', description: 'Optional. Sets the HTML id attribute on the outermost wrapper of this section for in-page anchor links (e.g. id "pricing" links via #pricing).' }),
            defineField({ name: 'title', title: 'Title', type: 'string' }),
            defineField({ name: 'intro', title: 'Intro', type: 'text', rows: 3 }),
            defineField({
              name: 'maxReviewsPerRow',
              title: 'Max Reviews Per Row',
              type: 'number',
              initialValue: 3,
              options: {
                list: [
                  { title: '1', value: 1 },
                  { title: '2', value: 2 },
                  { title: '3', value: 3 },
                  { title: '4', value: 4 },
                ],
                layout: 'radio',
              },
              validation: (r) => r.min(1).max(4),
            }),
            defineField({ name: 'reviews', title: 'Reviews', type: 'array', of: [reviewItem], validation: (r) => r.min(1) }),
            defineField({ name: 'ctaLabel', title: 'CTA Label', type: 'string' }),
            defineField({ name: 'ctaHref', title: 'CTA Href', type: 'string' }),
          ],
          preview: {
            select: { title: 'title', reviews: 'reviews' },
            prepare: ({ title, reviews }) => ({ title: 'Reviews Section', subtitle: title || withCount('review', reviews?.length) }),
          },
        }),
        defineArrayMember({
          name: 'faqSection',
          title: 'FAQ Section',
          type: 'object',
          fields: [
            defineField({ name: 'id', title: 'Anchor ID', type: 'string', description: 'Optional. Sets the HTML id attribute on the outermost wrapper of this section for in-page anchor links (e.g. id "pricing" links via #pricing).' }),
            defineField({ name: 'title', title: 'Title', type: 'string' }),
            defineField({ name: 'description', title: 'Description', type: 'text', rows: 3 }),
            defineField({ name: 'items', title: 'Questions & Answers', type: 'array', of: [faqItem], validation: (r) => r.min(1) }),
          ],
          preview: {
            select: { title: 'title', items: 'items' },
            prepare: ({ title, items }) => ({ title: 'FAQ Section', subtitle: title || withCount('question', items?.length) }),
          },
        }),
        defineArrayMember({
          name: 'imageShowcaseSection',
          title: 'Image Showcase Section',
          type: 'object',
          fields: [
            defineField({ name: 'id', title: 'Anchor ID', type: 'string', description: 'Optional. Sets the HTML id attribute on the outermost wrapper of this section for in-page anchor links (e.g. id "pricing" links via #pricing).' }),
            defineField({ name: 'title', title: 'Section Title', type: 'string' }),
            defineField({ name: 'intro', title: 'Section Intro', type: 'array', of: [{ type: 'block' }] }),
            defineField({
              name: 'items',
              title: 'Images',
              type: 'array',
              of: [imageShowcaseItem],
              validation: (r) => r.min(1).max(2).required(),
            }),
          ],
          preview: {
            select: { title: 'title', items: 'items' },
            prepare: ({ title, items }) => ({ title: 'Image Showcase Section', subtitle: title || withCount('image', items?.length) }),
          },
        }),
        defineArrayMember({
          name: 'financingWidgetSection',
          title: 'Financing Widget (Cherry)',
          type: 'object',
          description:
            "Cherry's \"Treat now, pay later\" payment-plan widget: hero, payment calculator, how it works and FAQ. Use it once per page. The widget fills itself in, so the fields here are optional.",
          fields: [
            defineField({ name: 'title', title: 'Title', type: 'string', description: 'Optional heading shown above the widget. The widget has its own headline, so this can stay empty.' }),
            defineField({ name: 'intro', title: 'Intro', type: 'text', rows: 3, description: 'Optional short paragraph above the widget.' }),
            defineField({
              name: 'defaultPurchaseAmount',
              title: 'Example Treatment Price',
              type: 'number',
              initialValue: 750,
              description: 'The dollar amount the payment calculator starts on. Visitors can change it.',
              validation: (r) => r.min(200).max(50000),
            }),
          ],
          preview: {
            select: { title: 'title' },
            prepare: ({ title }) => ({ title: 'Financing Widget (Cherry)', subtitle: title || 'Treat now, pay later' }),
          },
        }),
        defineArrayMember({
          name: 'contactSection',
          title: 'Contact Section',
          type: 'object',
          fields: [
            defineField({ name: 'id', title: 'Anchor ID', type: 'string', description: 'Optional. Sets the HTML id attribute on the outermost wrapper of this section for in-page anchor links (e.g. id "pricing" links via #pricing).' }),
            defineField({ name: 'title', title: 'Title', type: 'string' }),
            defineField({ name: 'text', title: 'Text', type: 'text', rows: 4 }),
            defineField({ name: 'phone', title: 'Phone', type: 'string' }),
            defineField({ name: 'email', title: 'Email', type: 'string' }),
            defineField({ name: 'address', title: 'Address', type: 'text', rows: 3 }),
            defineField({ name: 'hours', title: 'Hours', type: 'text', rows: 3 }),
          ],
          preview: {
            select: { title: 'title', phone: 'phone', email: 'email' },
            prepare: ({ title, phone, email }) => ({ title: 'Contact Section', subtitle: title || phone || email || 'Contact details' }),
          },
        }),
        defineArrayMember({
          name: 'legalSection',
          title: 'Legal Section',
          type: 'object',
          fields: [
            defineField({ name: 'id', title: 'Anchor ID', type: 'string', description: 'Optional. Sets the HTML id attribute on the outermost wrapper of this section for in-page anchor links (e.g. id "pricing" links via #pricing).' }),
            defineField({ name: 'title', title: 'Title', type: 'string' }),
            defineField({ name: 'content', title: 'Content', type: 'array', of: [{ type: 'block' }] }),
          ],
          preview: {
            select: { title: 'title' },
            prepare: ({ title }) => ({ title: 'Legal Section', subtitle: withUntitled(title) }),
          },
        }),
      ],
    }),
    defineField({
      name: 'seo',
      title: 'SEO',
      type: 'object',
      fields: [
        defineField({ name: 'title', title: 'SEO Title', type: 'string' }),
        defineField({ name: 'description', title: 'SEO Description', type: 'text', rows: 3 }),
        defineField({
          name: 'image',
          title: 'Social Share Image',
          type: 'image',
          description: 'Shown when this page is shared on Facebook, Instagram, iMessage or Slack. Ideally 1200x630. Leave empty to use this page’s main image, then the site-wide default.',
        }),
      ],
    }),
  ],
  preview: {
    select: { title: 'title', subtitle: 'slug.current' },
  },
});
