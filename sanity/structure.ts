import type { StructureResolver } from 'sanity/structure'
import { DocumentsIcon, ImageIcon, ImagesIcon, InfoOutlineIcon } from '@sanity/icons'

const SINGLETONS = ['landing', 'home', 'about']
const HIDDEN_TYPES = [
  ...SINGLETONS,
  'aboutProject',
  'homeSlide',
  'landingMedia',
  'projectBlock',
]

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Landing Page')
        .icon(ImageIcon)
        .child(S.document().schemaType('landing').documentId('landing').title('Landing Page')),
      S.listItem()
        .title('Home Page')
        .icon(ImagesIcon)
        .child(S.document().schemaType('home').documentId('home').title('Home Page')),
      S.listItem()
        .title('About Page')
        .icon(InfoOutlineIcon)
        .child(S.document().schemaType('about').documentId('about').title('About Page')),
      S.divider(),
      S.listItem()
        .title('About Projects')
        .icon(DocumentsIcon)
        .child(S.documentTypeList('aboutProject').title('About Projects')),
      S.divider(),
      ...S.documentTypeListItems().filter(
        (listItem) => !HIDDEN_TYPES.includes(listItem.getId() as string),
      ),
    ])
