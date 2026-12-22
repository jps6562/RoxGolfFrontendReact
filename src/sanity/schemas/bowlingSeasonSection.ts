import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'bowlingSeasonSection',
  title: 'Bowling Season Section',
  type: 'document',
  fields: [
    defineField({
      name: 'season',
      title: 'Season',
      type: 'string',
      description: 'e.g. "2026-2027" — sections are grouped by season on the Current Season page',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'sectionKey',
      title: 'Section',
      type: 'string',
      options: {
        list: [
          'Schedule',
          'Event Dues',
          'Handicapping',
          'Singles',
          'Teams — Season Long',
          'Substitution Procedures',
          'USBC Rules',
          'Payouts',
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({ name: 'title', title: 'Card Heading', type: 'string' }),
    defineField({ name: 'order', title: 'Display Order', type: 'number' }),
    defineField({
      name: 'highlight',
      title: 'Highlight this section',
      type: 'boolean',
      description: 'Renders the card in gold to call out important info (e.g. payout timing)',
      initialValue: false,
    }),
    defineField({
      name: 'body',
      title: 'Content',
      type: 'array',
      of: [
        {
          type: 'block',
          styles: [
            { title: 'Normal', value: 'normal' },
            { title: 'Sub-heading', value: 'h4' },
            { title: 'Note (italic)', value: 'blockquote' },
          ],
          lists: [{ title: 'Bullet', value: 'bullet' }],
          marks: {
            decorators: [
              { title: 'Bold', value: 'strong' },
              { title: 'Italic', value: 'em' },
              { title: 'Callout (red)', value: 'highlight' },
            ],
          },
        },
      ],
    }),
  ],
  orderings: [
    { title: 'Display Order', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }] },
  ],
  preview: {
    select: { title: 'title', subtitle: 'sectionKey', season: 'season' },
    prepare(selection: Record<string, string>) {
      return {
        title: selection.title || selection.subtitle,
        subtitle: [selection.season, selection.subtitle].filter(Boolean).join(' · '),
      }
    },
  },
})
