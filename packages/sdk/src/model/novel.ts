import { z } from 'zod'

import { sExpInfo, sGender } from './user'
import { sFlag, sNumeric, sSpoiler } from './utils'

const withNovelImage = <T extends { id: number }>(novel: T) => ({
  ...novel,
  image: `/media/novels/${novel.id}_tmb.jpg`,
})

const novelFields = { id: sNumeric, author: z.string(), name: z.string(), update_at: sNumeric }

export const sLessNovel = z.object(novelFields).transform(withNovelImage)

export const sCommonNovel = z
  .object({
    ...novelFields,
    liked: sFlag,
    is_favorite: sFlag.nullable(),
    likes: sNumeric,
    last_chapter_index: sNumeric,
    last_chapter_title: z.string(),
  })
  .transform(withNovelImage)

export const sNovelSeries = z.object({
  NCID: sNumeric,
  title: z.string(),
  sort: sNumeric,
  created_at: z.string(),
  status: sNumeric,
  on_at: z.string(),
  buy_nc: sNumeric,
  is_need_buy_nc: sFlag,
  is_need_login: sFlag,
  id: sNumeric,
  name: z.string(),
  new: sFlag,
  purchased: sFlag,
})

export const sNovelRelated = z
  .object({
    NID: sNumeric,
    id: sNumeric,
    name: z.string(),
    author: z.string(),
    chapter_update_at: sNumeric,
    update_at: z.string(),
    last_chapter_index: sNumeric,
    last_chapter_title: z.string(),
    likes: sNumeric,
  })
  .transform(withNovelImage)

const novelCommentFields = z.object({
  CID: sNumeric,
  parent_CID: sNumeric.optional(),
  NID: sNumeric.optional(),
  NCID: sNumeric,
  UID: sNumeric,
  comment: z.string(),
  addtime: sNumeric,
  likes: sNumeric,
  status: sNumeric,
  username: z.string(),
  nickname: z.string(),
  photo: z.string(),
  gender: sGender,
  update_at: sNumeric,
  pinning: sFlag.optional(),
  expinfo: sExpInfo,
  content: z.string().optional(),
  spoiler: sSpoiler.optional(),
})

export type NovelComment = z.output<typeof novelCommentFields> & { replys?: NovelComment[] }
export const sNovelComment: z.ZodType<NovelComment> = z.lazy(() =>
  z.object({ ...novelCommentFields.shape, replys: z.array(sNovelComment).optional() }),
)

export const sFullNovel = z
  .object({
    id: sNumeric,
    series_id: sNumeric,
    name: z.string(),
    addtime: sNumeric,
    description: z.string(),
    total_views: sNumeric,
    likes: sNumeric,
    is_end: sFlag,
    serial_status: z.string(),
    author: z.string(),
    tags: z.array(z.string()),
    liked: sFlag,
    is_favorite: sFlag,
    series: z.array(sNovelSeries),
    related_list: z.array(sNovelRelated),
    comment_total: z.array(sNovelComment),
  })
  .transform(withNovelImage)

export const sNovelContent = z.object({
  ncid: sNumeric,
  nid: sNumeric,
  name: z.string(),
  title: z.string(),
  content: z.string(),
  last_chapter_title: z.string(),
  total_favorites: sNumeric,
  total_views: sNumeric,
  total_likes: sNumeric,
  addtime: z.string(),
  adddt: z.string(),
  is_favorite: sFlag,
  liked: sFlag,
  related_list: z.array(sNovelRelated),
})
export type LessNovel = z.output<typeof sLessNovel>

export type CommonNovel = z.output<typeof sCommonNovel>

export type NovelSeries = z.output<typeof sNovelSeries>

export type NovelRelated = z.output<typeof sNovelRelated>

export type FullNovel = z.output<typeof sFullNovel>

export type NovelContent = z.output<typeof sNovelContent>