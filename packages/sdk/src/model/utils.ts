import { z } from 'zod'

export const sNumeric = z.union([
  z.number(),
  z
    .string()
    .regex(/^-?\d+(?:\.\d+)?$/)
    .transform(Number)
    .pipe(z.number()),
])
export type Numeric = z.input<typeof sNumeric>

export const sFlag = z.union([
  z.boolean(),
  z.literal([0, 1, '0', '1']).transform(value => value === 1 || value === '1'),
])

// 论坛使用 1 表示普通评论，2 表示剧透。
export const sSpoiler = z.union([
  z.boolean(),
  z.literal([1, 2, '1', '2']).transform(value => value === 2 || value === '2'),
])

export type PaginationQuery<T extends object = {}> = T & { page: number }

export const sMutationResult = z.looseObject({
  code: sNumeric.optional(),
  msg: z.string().optional(),
  status: z.union([sNumeric, z.string()]).optional(),
  type: z.enum(['add', 'remove']).optional(),
})

export type MutationResult = z.output<typeof sMutationResult>