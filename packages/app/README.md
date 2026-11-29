# JMComic 基座插件

基座将漫画、图文、小说、创作者和画册接入 Delta Comic。增强插件可通过 Cordis 使用基座当前的 JMComic SDK，包括已选择的分流、登录会话和图片解码器。

在增强插件的 `deltaComic()` 构建选项中设置 `pluginPeers: ['@delta-comic/plugin-jmcomic']`，并在 `package.json` 的 `peerDependencies` 中声明兼容版本。开发时安装或链接同名包以获取类型。在宿主中启用基座的 `plugin.zip` 后即可启用增强插件。

下面的增强插件在自己的页面中显示禁漫热门标签。

```ts
import type { Context } from '@delta-comic/client'
import { getJmcomic, pluginName } from '@delta-comic/plugin-jmcomic/platform'
import { defineComponent, h } from 'vue'

function hotTags(ctx: Context) {
  const sdk = getJmcomic(ctx)
  ctx.ui.registerRoute({
    path: '/tags',
    title: '热门标签',
    component: defineComponent({
      async setup() {
        const tags = await sdk.promote.getHotTags()
        return () => h('ul', tags.map(tag => h('li', { key: tag }, tag)))
      },
    }),
  })
}

export default [Object.assign(hotTags, { inject: ['ui', pluginName] })]
```
