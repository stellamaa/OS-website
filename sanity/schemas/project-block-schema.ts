import { defineType, defineField } from 'sanity'
import { ImageIcon, PlayIcon } from '@sanity/icons'

/** One full-viewport block on the project page: image or video */
const projectBlock = defineType({
  name: 'projectBlock',
  title: 'Project block',
  type: 'object',
  fields: [
    defineField({
      name: 'mediaType',
      title: 'Block type',
      type: 'string',
      options: {
        list: [
          { title: 'Image', value: 'image' },
          { title: 'Video', value: 'video' },
        ],
        layout: 'radio',
      },
      initialValue: 'image',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'caption',
      title: 'Caption',
      type: 'string',
      description: 'Shown centered at the bottom of the page for this block (e.g. “Fountain Detail”)',
    }),
    defineField({
      name: 'displayMode',
      title: 'Display',
      type: 'string',
      description:
        'Landscape: desktop full-bleed; mobile centered with white above & below. Portrait: desktop viewport-tall / natural width; mobile full-bleed. Irregular: desktop viewport-tall / natural width; mobile full-width natural height (no letterboxing).',
      options: {
        list: [
          { title: 'Landscape', value: 'landscape' },
          { title: 'Portrait', value: 'portrait' },
          { title: 'Irregular', value: 'irregular' },
        ],
        layout: 'radio',
      },
      initialValue: 'landscape',
      validation: (rule) =>
        rule.custom((value, context) => {
          const parent = context.parent as { mediaType?: string } | undefined
          if (
            (parent?.mediaType === 'image' || parent?.mediaType === 'video') &&
            !value
          ) {
            return 'Pick a display mode'
          }
          return true
        }),
    }),
    defineField({
      name: 'image',
      title: 'Image',
      type: 'image',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          title: 'Alternative text',
          type: 'string',
        }),
      ],
      hidden: ({ parent }) => parent?.mediaType !== 'image',
      validation: (rule) =>
        rule.custom((value, context) => {
          const parent = context.parent as { mediaType?: string } | undefined
          if (parent?.mediaType === 'image' && !value) return 'Image is required'
          return true
        }),
    }),
    defineField({
      name: 'video',
      title: 'Video',
      type: 'file',
      options: { accept: 'video/*' },
      hidden: ({ parent }) => parent?.mediaType !== 'video',
      validation: (rule) =>
        rule.custom((value, context) => {
          const parent = context.parent as { mediaType?: string } | undefined
          if (parent?.mediaType === 'video' && !value) return 'Video is required'
          return true
        }),
    }),
    defineField({
      name: 'poster',
      title: 'Video poster (optional)',
      type: 'image',
      options: { hotspot: true },
      hidden: ({ parent }) => parent?.mediaType !== 'video',
    }),
    defineField({
      name: 'text',
      title: 'Text (deprecated)',
      type: 'text',
      rows: 8,
      deprecated: {
        reason: 'Use the project-level Text field instead. This will be removed later.',
      },
      readOnly: true,
      hidden: ({ value }) => value === undefined,
      initialValue: undefined,
    }),
    defineField({
      name: 'textMobile',
      title: 'Text mobile (deprecated)',
      type: 'text',
      rows: 8,
      deprecated: {
        reason: 'Use the project-level Text (mobile) field instead. This will be removed later.',
      },
      readOnly: true,
      hidden: ({ value }) => value === undefined,
      initialValue: undefined,
    }),
  ],
  preview: {
    select: {
      mediaType: 'mediaType',
      displayMode: 'displayMode',
      caption: 'caption',
      media: 'image',
    },
    prepare: ({ mediaType, displayMode, caption, media }) => {
      const typeLabel = mediaType === 'video' ? 'Video' : 'Image'
      const modeLabel =
        displayMode === 'portrait'
          ? 'Portrait'
          : displayMode === 'irregular'
            ? 'Irregular'
            : displayMode === 'landscape'
              ? 'Landscape'
              : null
      const subtitle = [modeLabel, caption].filter(Boolean).join(' · ')
      return {
        title: typeLabel,
        subtitle: subtitle || typeLabel,
        media: mediaType === 'video' ? PlayIcon : media || ImageIcon,
      }
    },
  },
})

export default projectBlock
