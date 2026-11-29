import type { UniItem, UniItemRaw } from '@delta-comic/client'
import type { PageResult } from '@delta-comic/jmcomic-sdk'

import { contentKeys, pluginName } from '@/constants'
import { fromCommonComic, fromCommonNovel } from '@/models/items'
import { runtime } from '@/runtime/session'

async function collect<T>(
  fetch: (page: number) => Promise<PageResult<T>>,
  toItem: (entry: T) => UniItem,
) {
  const items: UniItem[] = []
  for (let page = 1; ; page++) {
    const result = await fetch(page)
    items.push(...result.list.map(toItem))
    if (!result.list.length || items.length >= result.total) return items
  }
}

export async function downloadFavorites(signal: AbortSignal) {
  const { user, novel } = runtime.jm
  const [comics, novels] = await Promise.all([
    collect(page => user.getFavoriteList({ page }, signal), fromCommonComic),
    collect(page => novel.getFavoriteList({ page }, signal), fromCommonNovel),
  ])
  return [...comics, ...novels]
}

export async function uploadFavorites(items: UniItemRaw[], signal: AbortSignal) {
  for (const item of items) {
    const type = item.contentType
    if (!Array.isArray(type) || type[0] !== pluginName) continue
    if (type[1] === contentKeys.comic) await runtime.jm.comic.favorite({ id: item.id }, signal)
    if (type[1] === contentKeys.novel) await runtime.jm.novel.favorite({ id: item.id }, signal)
  }
}