import { defineField, defineType } from 'sanity';

export default defineType({
  name: 'faq',
  title: 'Question',
  type: 'object',
  fields: [
    defineField({
      name: 'question',
      title: 'Question',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'answer',
      title: 'Answer',
      type: 'text',
      rows: 3,
      description: 'Plain text. Two or three sentences reads best.',
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: { title: 'question', subtitle: 'answer' },
  },
});
