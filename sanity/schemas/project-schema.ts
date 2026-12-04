import { defineType, defineField, defineArrayMember } from 'sanity'

const project = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Project Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'text',
      title: 'Text',
      type: 'text',
      rows: 8,
      description:
        'Optional project description. Shown when visitors tap Text (overlay on desktop, full page on mobile).',
    }),
    defineField({
      name: 'textMobile',
      title: 'Text (mobile, deprecated)',
      type: 'text',
      rows: 8,
      deprecated: {
        reason: 'Use the main Text field for all screen sizes. This will be removed later.',
      },
      readOnly: true,
      hidden: ({ value }) => value === undefined,
      initialValue: undefined,
    }),
    defineField({
      name: 'blocks',
      title: 'Page blocks',
      type: 'array',
      description:
        'Images and videos. Pick Landscape, Portrait, or Irregular display for each. Project text lives in the Text field above.',
      of: [
        defineArrayMember({ type: 'projectBlock', title: 'Image / Video' }),
      ],
      options: {
        sortable: true,
      },
    }),
  ],
})

export default project
