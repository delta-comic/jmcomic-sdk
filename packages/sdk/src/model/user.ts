import { z } from 'zod'

import { sFlag, sNumeric } from './utils'

export const sGender = z.union([
  z.enum(['Male', 'Female']),
  z.null(),
  z.literal('null').transform(() => null),
  z.literal('').transform(() => null),
])

export const sBadge = z.object({ content: z.string(), id: sNumeric, name: z.string() })

export const sExpInfo = z.object({
  level_name: z.string(),
  level: sNumeric,
  exp: sNumeric,
  nextLevelExp: sNumeric,
  expPercent: sNumeric,
  uid: sNumeric,
  badges: z.array(sBadge),
})

export const sUserMe = z.object({
  ...sExpInfo.shape,
  ad_free: sFlag,
  ad_free_before: z.string(),
  album_favorites: sNumeric,
  album_favorites_max: sNumeric,
  charge: z.union([z.string(), z.number().transform(String)]),
  coin: sNumeric,
  email: z.string().optional(),
  emailverified: z.union([sFlag, z.enum(['yes', 'no']).transform(value => value === 'yes')]),
  fname: z.string(),
  gender: sGender.nullable(),
  invitation_qrcode: z.string(),
  invitation_url: z.string(),
  invited_cnt: sNumeric,
  jar: z.string(),
  jwttoken: z.string().optional(),
  message: z.string(),
  photo: z.string(),
  s: z.string(),
  username: z.string(),
})

export const sUserEdit = z.object({
  aboutMe: z.string(),
  birthPlace: z.string(),
  birthday: z.string(),
  city: z.string(),
  collections: z.string(),
  company: z.string(),
  country: z.string(),
  erogenic: z.string(),
  email: z.string().optional(),
  favorite: z.string(),
  firstName: z.string(),
  gender: sGender,
  hate: z.string(),
  ideal: z.string(),
  infoHere: z.string(),
  lastName: z.string(),
  nickName: z.string(),
  occupation: z.string(),
  password: z.string(),
  password_confirm: z.string(),
  relations: z.string(),
  school: z.string(),
  sexuality: z.string(),
  status: z.string(),
  website: z.string(),
})

const taskFields = {
  ...sBadge.shape,
  coin: sNumeric,
  rule: z.string(),
  begin_time: z.string(),
  end_time: z.string(),
  created_at: z.string(),
  done: sFlag,
}

export const sBadgeItem = z.object({
  ...taskFields,
  type: z.literal('badge'),
  updated_at: z.string(),
})

export const sTitleItem = z.object({
  ...taskFields,
  type: z.literal('title'),
  updated_at: z.string().nullable(),
})

export type Gender = z.output<typeof sGender>

export type Badge = z.output<typeof sBadge>

export type ExpInfo = z.output<typeof sExpInfo>

export type UserMe = z.output<typeof sUserMe>

export type UserEdit = z.output<typeof sUserEdit>

export type BadgeItem = z.output<typeof sBadgeItem>

export type TitleItem = z.output<typeof sTitleItem>