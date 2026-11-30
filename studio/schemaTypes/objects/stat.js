import { defineField, defineType } from 'sanity';

export default defineType({
  name: 'stat',
  title: 'Statistic',
  type: 'object',
  fields: [
    defineField({
      name: 'value',
      title: 'Value',
      type: 'string',
      description: 'Shown large, e.g. "1,500+" or "7+".',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'label',
      title: 'Label',
      type: 'string',
      description: 'Shown small underneath, e.g. "Students trained".',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'source',
      title: 'Source',
      type: 'string',
      description: 'Who published the figure and when, e.g. "Harvard Business Review, 2011".',
    }),
    defineField({ name: 'sourceUrl', title: 'Source link', type: 'url' }),
  ],
  preview: {
    select: { title: 'value', subtitle: 'label' },
  },
});
