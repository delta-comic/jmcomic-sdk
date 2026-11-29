import { z } from 'zod'

import { sCommentFields } from './comment'
import { sExpInfo, sGender } from './user'
import { sFlag, sNumeric } from './utils'

export const sCommonBlog = z.object({
  id: sNumeric,
  uid: sNumeric,
  username: z.string(),
  user_photo: z.string().optional().nullable(),
  gender: sGender.optional(),
  game_url: z.string().optional().nullable(),
  gid: sNumeric.optional().nullable(),
  title: z.string(),
  tags: z.array(z.string()).transform(tags =>
    tags
      .flatMap(tag => tag.split(','))
      .map(tag => tag.trim())
      .filter(Boolean),
  ),
  category: z.object({ name: z.string().nullable(), slug: z.string().nullable() }),
  content: z.string(),
  photo: z.string(),
  total_views: sNumeric,
  total_comments: sNumeric,
  total_likes: sNumeric,
  date: z.string().optional(),
})

export const sFullBlog = z.object({
  ...sCommonBlog.shape,
  nickname: z.string(),
  expInfo: sExpInfo,
  is_liked: sFlag,
})

const sBlogCommentFields = z.object({ ...sCommentFields.shape, BID: sNumeric })
export type BlogComment = z.output<typeof sBlogCommentFields> & { replys?: BlogComment[] }
export const sBlogComment: z.ZodType<BlogComment> = z.lazy(() =>
  z.object({ ...sBlogCommentFields.shape, replys: z.array(sBlogComment).optional() }),
)

export type CommonBlog = z.output<typeof sCommonBlog>

export type FullBlog = z.output<typeof sFullBlog>