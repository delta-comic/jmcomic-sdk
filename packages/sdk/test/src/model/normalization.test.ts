import { expect, it, vi } from 'vitest'

import { JMComic, SortType, sNumeric, sSpoiler, sUserMe } from '../../../src'

it('normalizes mixed representations through the comic search endpoint', async () => {
  const category = { id: null, title: null }
  const comic = {
    id: '42',
    name: '123',
    author: '001',
    image: '',
    category,
    category_sub: category,
    liked: '0',
    is_favorite: '1',
  }
  vi.stubGlobal('fetch', async () =>
    Response.json({
      data: { total: '2', content: [comic, { ...comic, id: 43, liked: 1, is_favorite: false }] },
    }),
  )
  try {
    const sdk = new JMComic({ baseUrl: 'https://example.test' })
    await expect(
      sdk.comic.searchByCategory({ page: 1, category: '', order: SortType.Relate }),
    ).resolves.toMatchObject({
      total: 2,
      list: [
        { id: 42, name: '123', author: '001', liked: false, is_favorite: true },
        { id: 43, liked: true, is_favorite: false },
      ],
    })
  } finally {
    vi.unstubAllGlobals()
  }
})

it('decodes the forum spoiler convention', () => {
  expect([1, '1', 2, '2'].map(value => sSpoiler.parse(value))).toEqual([false, false, true, true])
})

it('preserves decimal experience percentages and rejects empty numeric values', () => {
  expect(sNumeric.parse('51.25')).toBe(51.25)
  expect(sNumeric.safeParse('').success).toBe(false)
})

it('preserves charge progress and decodes email verification on login', () => {
  const fields = sUserMe.pick({ charge: true, emailverified: true })
  expect(fields.parse({ charge: '3/10', emailverified: 'yes' })).toEqual({
    charge: '3/10',
    emailverified: true,
  })
  expect(fields.parse({ charge: 0, emailverified: 'no' })).toEqual({
    charge: '0',
    emailverified: false,
  })
})