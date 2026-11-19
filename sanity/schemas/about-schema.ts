import { defineType, defineField } from 'sanity'

const about = defineType({
  name: 'about',
  title: 'About Page',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      description: 'Internal title for Studio (not shown on the site)',
      initialValue: 'About Page',
    }),
    defineField({
      name: 'tagline',
      title: 'Tagline',
      type: 'text',
      rows: 3,
      description: 'Text shown under the wordmark on the about page',
      initialValue: 'is an architecture studio based in Barcelona, Spain.',
    }),
    defineField({
      name: 'aboutText',
      title: 'About Text',
      type: 'array',
      of: [
        { type: 'block' },
        {
          type: 'object',
          name: 'lineBreak',
          title: 'Line break',
          description: 'Adds a line break. Use when you want to start a new line.',
          fields: [
            defineField({
              name: 'marker',
              title: 'Marker',
              type: 'string',
              initialValue: 'lineBreak',
              hidden: true,
            }),
          ],
          preview: {
            prepare: () => ({ title: 'Line break', subtitle: 'Adds a new line' }),
          },
        },
      ],
      description: 'Main text about the gallery',
    }),
    defineField({
      name: 'downloadCV',
      title: 'Download CV',
      type: 'file',
      description: 'Download the CV',
    }),
    defineField({
      name: 'address',
      title: 'Address',
      type: 'string',
      description: 'Address text',
    }),
    defineField({
      name: 'contactPhone',
      title: 'Contact Phone',
      type: 'string',
      description: 'Include country code, e.g. +44 (0)752033690',
    }),
    defineField({
      name: 'contactEmail',
      title: 'Contact Email',
      type: 'string',
    }),
  ],
})

export default about
