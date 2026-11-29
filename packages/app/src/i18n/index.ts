import type { PluginLocaleMessages } from '@delta-comic/client'

import { runtime } from '@/runtime/session'

import zhCN from './locales/zh-CN'

export const jmcomicMessages = { 'zh-CN': zhCN } satisfies PluginLocaleMessages
export const useTranslate = () => {
  return runtime.translate.bind(runtime)
}