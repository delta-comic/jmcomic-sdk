import { z } from 'zod'

import { sNumeric } from './utils'

const withBookImage = <T extends { id: number }>(book: T) => ({
  ...book,
  image: `/media/library/album/${book.id}/thumb/album.jpg`,
})

export const sCommonBook = z
  .object({ author: z.string(), id: sNumeric, name: z.string(), update_at: sNumeric })
  .transform(withBookImage)

export const sLessBook = z.object({
  id: sNumeric,
  author_name: z.string(),
  update_date: z.string(),
  author_avatar: z.string(),
  background_image: z.string(),
})

export const sRelatedBook = z
  .object({
    id: sNumeric,
    work_title: z.string(),
    work_date: z.string(),
    platform_name: z.string(),
  })
  .transform(withBookImage)

export const sBookAuthor = z.object({
  work_title: z.string().optional().default(''),
  work_date: z.string().optional().default(''),
  author_id: sNumeric,
  author_name: z.string(),
  author_avatar: z.string(),
  background_image: z.string(),
  sponsor: z.array(z.object({ platform_url: z.string(), platform_name: z.string() })),
  related_works: z.array(sRelatedBook),
  filters: z.object({
    language: z.array(z.string()),
    source: z.array(z.object({ service: z.string(), name: z.string() })),
  }),
})

export const sBookRelates = z.object({
  work_date: z.string(),
  author_name: z.string(),
  work_title: z.string(),
  related_works: z.array(sRelatedBook),
})

export const sBookContents = z
  .object({
    id: sNumeric,
    name: z.string(),
    total_page: sNumeric,
    images: z.array(z.object({ page: sNumeric, image: z.string() })),
    content: z.string(),
    addtime: sNumeric,
    adddt: z.string(),
  })
  .transform(withBookImage)
export type CommonBook = z.output<typeof sCommonBook>

export type LessBook = z.output<typeof sLessBook>

export type RelatedBook = z.output<typeof sRelatedBook>

export type BookAuthor = z.output<typeof sBookAuthor>

export type BookRelates = z.output<typeof sBookRelates>

export type BookContents = z.output<typeof sBookContents>