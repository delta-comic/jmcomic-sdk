import { expect, it, vi } from 'vitest'

import { JMComic, SortType, sNumeric, sPromoteItem, sSpoiler, sUserMe } from '../../../src'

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
    const query = { page: 1, category: '', order: SortType.Relate }
    await expect(sdk.comic.searchByCategory(query)).resolves.toMatchObject({
      total: '2',
      list: [comic, { ...comic, id: 43, liked: 1, is_favorite: false }],
    })
    sdk.config.requestIsCheckResponse = true
    await expect(sdk.comic.searchByCategory(query)).resolves.toMatchObject({
      total: 2,
      list: [
        {
          id: 42,
          image: '/media/albums/42_3x4.jpg',
          name: '123',
          author: '001',
          liked: false,
          is_favorite: true,
        },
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

it('selects the cover convention from the promotion type for identical item shapes', () => {
  const item = { id: '42', author: '', name: '', update_at: 1 }
  const group = { id: 1, title: '', slug: '', filter_val: '', content: [item] }
  expect(sPromoteItem.parse({ ...group, type: 'novels' }).content[0]?.image).toBe(
    '/media/novels/42_tmb.jpg',
  )
  expect(sPromoteItem.parse({ ...group, type: 'library' }).content[0]?.image).toBe(
    '/media/library/album/42/thumb/album.jpg',
  )
})