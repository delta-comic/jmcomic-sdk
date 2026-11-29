import '@/index.css'
import type { Component, Context } from '@delta-comic/client'
import { SortType } from '@delta-comic/jmcomic-sdk'

import { jmcomicSubscribe } from '@/adapters/search'
import { searchKeys } from '@/constants'
import { jmcomicMessages } from '@/i18n'
import { content } from '@/plugin/content'
import { remotes } from '@/plugin/remotes'
import { user } from '@/plugin/user'
import { startSession } from '@/runtime/session'

async function jmcomic(ctx: Context) {
  const runtime = startSession(ctx)
  ctx.i18n.register(jmcomicMessages)
  await runtime.restoreSession()
  await ctx.remote.register(remotes)
  runtime.signal.throwIfAborted()
  ctx.provide('jmcomic', runtime.jm)
  ctx.user.register(user)
  ctx.share.register({ subscribe: jmcomicSubscribe })
  await runtime.preload()
  content.promotes.categories = (runtime.categories?.categories ?? [])
    .flatMap(category => [category, ...(category.sub_categories ?? [])])
    .map(({ name, slug }) => ({
      title: name,
      namespace: slug,
      search: {
        input: `category:${slug}`,
        search: { method: searchKeys.keyword, sort: SortType.Relate },
      },
    }))
  ctx.content.register(content)
}

export default [
  Object.assign(jmcomic, {
    provide: 'jmcomic',
    inject: ['config', 'i18n', 'network', 'remote', 'content', 'user', 'share'],
  }),
] satisfies Component.Function[]