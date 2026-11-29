import type { Context } from '@delta-comic/client'
import type { JMComic } from '@delta-comic/jmcomic-sdk'

export { pluginName, contentKeys, searchKeys } from './constants'

declare module '@delta-comic/client' {
  interface Context {
    jmcomic: JMComic
  }
}

export const getJmcomic = (ctx: Context): JMComic => ctx.jmcomic