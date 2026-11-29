import { z } from 'zod'

import { sComment } from './comment'
import { sFlag, sNumeric } from './utils'

const withComicImage = <T extends { id: number }>(comic: T) => ({
  ...comic,
  image: `/media/albums/${comic.id}_3x4.jpg`,
})

export const sCategory = z.object({ id: sNumeric.nullable(), title: z.string().nullable() })

export const sSeries = z.object({ id: sNumeric, name: z.string(), sort: sNumeric })

export const sBaseComic = z.object({
  id: sNumeric,
  name: z.string(),
  is_favorite: sFlag,
  liked: sFlag,
})

export const sLessComic = z.object({
  ...sBaseComic.shape,
  addtime: sNumeric,
  images: z.array(z.string()),
  series: z.array(sSeries),
  series_id: sNumeric,
  tags: z.string(),
})

const commonComic = z.object({
  ...sBaseComic.shape,
  author: z.string(),
  description: z.string().optional().nullable(),
  category: sCategory,
  category_sub: sCategory,
  update_at: sNumeric.optional(),
})

export const sCommonComic = commonComic.transform(withComicImage)
export const sSavedComic = commonComic
  .extend({ is_favorite: sFlag.default(true), liked: sFlag.default(false) })
  .transform(withComicImage)

export const sRecommendComic = z
  .object({ id: sNumeric, author: z.string(), name: z.string() })
  .transform(withComicImage)

export const sFullComic = z
  .object({
    ...sBaseComic.shape,
    images: z.array(z.string()),
    addtime: sNumeric,
    description: z.string(),
    total_views: sNumeric,
    series: z.array(sSeries),
    series_id: sNumeric,
    comment_total: sNumeric,
    author: z.array(z.string()),
    tags: z.array(z.string()),
    works: z.array(z.string()),
    actors: z.array(z.string()),
    related_list: z.array(sRecommendComic),
    is_aids: sFlag,
    price: z.union([sNumeric, z.literal('').transform(() => null)]),
    purchased: z.union([sFlag, z.literal('').transform(() => null)]),
    likes: sNumeric,
  })
  .transform(withComicImage)

export const sComicComment = sComment

export type Category = z.output<typeof sCategory>

export type Series = z.output<typeof sSeries>

export type BaseComic = z.output<typeof sBaseComic>

export type LessComic = z.output<typeof sLessComic>

export type CommonComic = z.output<typeof sCommonComic>

export type RecommendComic = z.output<typeof sRecommendComic>

export type FullComic = z.output<typeof sFullComic>

export type ComicComment = z.output<typeof sComicComment>