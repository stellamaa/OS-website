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
        'Optional project description. Shown as a fixed overlay when visitors tap Text; stays visible while scrolling images.',
    }),
    defineField({
      name: 'textMobile',
      title: 'Text (mobile)',
      type: 'text',
      rows: 8,
      description:
        'Optional. If set, mobile shows this instead of Text — use for shorter or different paragraphs on small screens.',
    }),
    defineField({
      name: 'blocks',
      title: 'Page blocks',
      type: 'array',
      description:
        'Images and videos. Pick Landscape, Portrait, or Irregular display for each. Project text lives in the Text fields above.',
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
