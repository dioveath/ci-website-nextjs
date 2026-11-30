import { defineField, defineType } from 'sanity';

export default defineType({
  name: 'statSection',
  title: 'Section with figures',
  type: 'object',
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string', validation: (Rule) => Rule.required() }),
    defineField({ name: 'description', title: 'Description', type: 'text', rows: 3 }),
    defineField({ name: 'stats', title: 'Figures', type: 'array', of: [{ type: 'stat' }] }),
  ],
});
