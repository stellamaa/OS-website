import { defineType, defineField, defineArrayMember } from 'sanity'
import { ImageIcon, PlayIcon } from '@sanity/icons'

/** One landing enter-page media item: image or muted looping video */
export const landingMedia = defineType({
  name: 'landingMedia',
  title: 'Landing media',
  type: 'object',
  icon: ImageIcon,
  fields: [
    defineField({
      name: 'mediaType',
      title: 'Media type',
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
      description: 'Upload an MP4 (or similar). Plays muted, looping, full-bleed.',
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
      description: 'Still frame shown before the video loads',
      hidden: ({ parent }) => parent?.mediaType !== 'video',
    }),
  ],
  preview: {
    select: {
      mediaType: 'mediaType',
      media: 'image',
      poster: 'poster',
    },
    prepare: ({ mediaType, media, poster }) => ({
      title: mediaType === 'video' ? 'Video' : 'Image',
      media: mediaType === 'video' ? poster || PlayIcon : media || ImageIcon,
    }),
  },
})

const landing = defineType({
  name: 'landing',
  title: 'Landing Page',
  type: 'document',
  icon: ImageIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      description: 'Internal title for Studio (not shown on the site)',
      initialValue: 'Landing Page',
    }),
    defineField({
      name: 'media',
      title: 'Hero media',
      type: 'array',
      description:
        'Add up to 20 images or muted looping videos. On each visit one is chosen at random for the enter page.',
      of: [defineArrayMember({ type: 'landingMedia', title: 'Image / Video' })],
      validation: (rule) => rule.max(20),
      options: {
        sortable: true,
      },
    }),
    defineField({
      name: 'heroImage',
      title: 'Hero Image (deprecated)',
      type: 'image',
      description: 'Replaced by Hero media above. Kept for existing content until migrated.',
      deprecated: {
        reason: 'Use Hero media instead. Add images/videos there; this field will be removed later.',
      },
      readOnly: true,
      hidden: ({ value }) => value === undefined,
      initialValue: undefined,
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          title: 'Alternative text',
          type: 'string',
        }),
      ],
    }),
    defineField({
      name: 'enterText',
      title: 'Enter text',
      type: 'string',
      description: 'Text shown on the landing page (e.g. “click anywhere to enter site”)',
      initialValue: 'click anywhere to enter site',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      media: 'media.0.image',
      fallback: 'heroImage',
    },
    prepare: ({ title, media, fallback }) => ({
      title: title || 'Landing Page',
      media: media || fallback,
    }),
  },
})

export default landing
