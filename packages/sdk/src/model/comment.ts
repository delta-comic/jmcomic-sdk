import { z } from 'zod'

import { sExpInfo, sGender } from './user'
import { sNumeric, sSpoiler } from './utils'

export const sCommentFields = z.object({
  CID: sNumeric,
  AID: sNumeric.optional().nullable(),
  BID: sNumeric.optional().nullable(),
  NID: sNumeric.optional().nullable(),
  NCID: sNumeric.optional().nullable(),
  UID: sNumeric,
  username: z.string(),
  nickname: z.string(),
  likes: sNumeric,
  gender: sGender,
  update_at: sNumeric,
  addtime: z.string(),
  parent_CID: sNumeric,
  expinfo: sExpInfo,
  name: z.string().optional().nullable(),
  content: z.string(),
  photo: z.string(),
  spoiler: sSpoiler,
})

export type Comment = z.output<typeof sCommentFields> & { replys?: Comment[] }
export const sComment: z.ZodType<Comment> = z.lazy(() =>
  z.object({ ...sCommentFields.shape, replys: z.array(sComment).optional() }),
)