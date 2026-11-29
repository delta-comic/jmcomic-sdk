import { z } from 'zod'

import { sCommonBook } from './book'
import { sCommonComic } from './comic'
import { sLessNovel } from './novel'
import { sNumeric } from './utils'

const promoteFields = {
  id: sNumeric,
  title: z.string(),
  slug: z.string(),
  filter_val: z.union([sNumeric, z.literal('').transform(() => null)]),
}
export const sPromoteItem = z.union([
  z.object({ ...promoteFields, type: z.literal('novels'), content: z.array(sLessNovel) }),
  z.object({ ...promoteFields, type: z.literal('library'), content: z.array(sCommonBook) }),
  z.object({ ...promoteFields, type: z.string(), content: z.array(sCommonComic) }),
])

export const sWeekBest = z.object({
  categories: z.array(z.object({ id: sNumeric, title: z.string(), time: z.string() })),
  type: z.array(z.object({ id: z.string(), title: z.string() })),
})

export const sCategoryResult = z.object({
  id: sNumeric,
  name: z.string(),
  slug: z.string(),
  total_albums: sNumeric,
  type: z.string().optional().default(''),
  sub_categories: z
    .array(z.object({ CID: sNumeric, name: z.string(), slug: z.string() }))
    .transform(items => items.map(item => ({ id: item.CID, name: item.name, slug: item.slug })))
    .optional(),
})

export const sCategoriesResult = z.object({
  categories: z.array(sCategoryResult),
  blocks: z.array(z.object({ title: z.string(), content: z.array(z.string()) })),
})
export enum SortType {
  Relate = '',
  Like = 'tf',
  ImageMost = 'mp',

  TotalViewBest = 'mv',
  MonthViewBest = 'mv_m',
  WeekViewBest = 'mv_w',
  TodayViewBest = 'mv_t',
}
export type PromoteItem = z.output<typeof sPromoteItem>

export type WeekBest = z.output<typeof sWeekBest>

export type CategoryResult = z.output<typeof sCategoryResult>

export type CategoriesResult = z.output<typeof sCategoriesResult>