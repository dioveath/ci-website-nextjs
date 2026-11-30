import { defineField, defineType } from 'sanity';

export default defineType({
  name: 'businessPage',
  title: 'Business Page',
  type: 'document',
  fields: [
    defineField({ name: 'hero', title: 'Hero', type: 'hero' }),
    defineField({
      name: 'promise',
      title: 'Promise',
      description: 'One line beside the hero button.',
      type: 'string',
    }),
    defineField({
      name: 'capacity',
      title: 'Capacity',
      description: 'Shown in the hero and above the booking calendar, e.g. "We take on 3 new businesses a month."',
      type: 'string',
    }),
    defineField({
      name: 'figures',
      title: 'Hero figures',
      description: 'Percentages, drawn as bars beside the hero, e.g. "76%".',
      type: 'array',
      of: [{ type: 'stat' }],
      validation: (Rule) => Rule.max(4),
    }),
    defineField({ name: 'offer', title: 'Services section', type: 'statSection' }),
    defineField({
      name: 'focus',
      title: 'Primary services',
      description: 'Shown large, first.',
      type: 'array',
      of: [{ type: 'service' }],
      validation: (Rule) => Rule.max(2),
    }),
    defineField({ name: 'services', title: 'More services', type: 'array', of: [{ type: 'service' }] }),
    defineField({ name: 'reply', title: 'Reply section', type: 'statSection' }),
    defineField({ name: 'reach', title: 'Reach section', type: 'statSection' }),
    defineField({
      name: 'steps',
      title: 'How we work',
      type: 'array',
      of: [{ type: 'step' }],
      validation: (Rule) => Rule.max(4),
    }),
    defineField({
      name: 'faqs',
      title: 'Frequently asked questions',
      type: 'array',
      of: [{ type: 'faq' }],
    }),
    defineField({
      name: 'booking',
      title: 'Booking',
      type: 'object',
      fields: [
        defineField({ name: 'title', title: 'Title', type: 'string' }),
        defineField({ name: 'description', title: 'Description', type: 'text', rows: 3 }),
        defineField({
          name: 'link',
          title: 'Cal.com link',
          description: 'The event to book, e.g. https://cal.com/charicha/30min. Leave empty to show only the enquiry form.',
          type: 'url',
          validation: (Rule) =>
            Rule.uri({ scheme: ['https'] }).custom((link) => !link || /^https:\/\/cal\.com\/[^/]+\/[^/]+$/.test(link) || 'Use a Cal.com event link like https://cal.com/charicha/30min'),
        }),
      ],
    }),
  ],
  preview: {
    prepare: () => ({ title: 'Business Page' }),
  },
});
