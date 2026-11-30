import { defineField, defineType } from 'sanity';

export default defineType({
  name: 'service',
  title: 'Service',
  type: 'object',
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string', validation: (Rule) => Rule.required() }),
    defineField({ name: 'body', title: 'Body', type: 'text', rows: 3, validation: (Rule) => Rule.required() }),
    defineField({
      name: 'image',
      title: 'Photo',
      description: 'Primary services only: shown at the top of the card.',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'points',
      title: 'Flow',
      description: 'Primary services only: the stages from input to result, shown as a flow.',
      type: 'array',
      of: [{ type: 'string' }],
    }),
  ],
  preview: {
    select: { title: 'title', subtitle: 'body' },
  },
});
