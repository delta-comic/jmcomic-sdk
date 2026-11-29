import { z } from 'zod'

import { sUserMe } from './user'

export const sLoginData = z.object({ username: z.string(), password: z.string() })

export const sLoginUser = z.object({
  data: sLoginData.optional(),
  username: z.string(),
  user: sUserMe,
})
export type LoginData = z.output<typeof sLoginData>

export type LoginUser = z.output<typeof sLoginUser>