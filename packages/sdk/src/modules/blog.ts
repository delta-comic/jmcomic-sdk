import { z } from 'zod'

import type {
  BlogComment,
  CommonBlog,
  JMComic,
  MutationResult,
  Numeric,
  PageResult,
  PaginationQuery,
  SortType,
} from '..'
import { jsonToFormData } from '../helpers'
import { sBlogComment, sCommonBlog, sFullBlog } from '../model/blog'
import { sRecommendComic } from '../model/comic'
import { sMutationResult, sNumeric } from '../model/utils'

const sBlogPage = z.object({ list: z.array(sCommonBlog), count: sNumeric })
const sBlogCommentPage = z.object({ list: z.array(sBlogComment), total: sNumeric })
const sBlogDetail = z.object({
  info: sFullBlog,
  related_comics: z.array(sRecommendComic).optional(),
  related_blogs: z.array(sCommonBlog).optional(),
})

export type BlogDetail = z.output<typeof sBlogDetail>

export class Blog {
  public constructor(protected readonly sdk: JMComic) {}

  public async search(
    data: PaginationQuery<{ type: string; keyword?: string; order?: SortType }>,
    signal?: AbortSignal,
  ): Promise<PageResult<CommonBlog>> {
    const result = await this.sdk.requester.request(
      'get',
      this.sdk.config.apiPath.blog.search,
      sBlogPage,
      {
        searchParams: {
          mode: 'blog',
          page: data.page,
          blog_type: data.type,
          search_query: data.keyword,
          o: data.order,
        },
        signal,
      },
    )
    return { list: result.list, total: result.count }
  }

  public getInfo(data: { id: Numeric }, signal?: AbortSignal): Promise<BlogDetail> {
    return this.sdk.requester.request('get', this.sdk.config.apiPath.blog.detail, sBlogDetail, {
      searchParams: { id: data.id },
      signal,
    })
  }

  public getComments(
    data: PaginationQuery<{ id: Numeric }>,
    signal?: AbortSignal,
  ): Promise<PageResult<BlogComment>> {
    return this.sdk.requester.request(
      'get',
      this.sdk.config.apiPath.forum.comments,
      sBlogCommentPage,
      { searchParams: { mode: 'blog', page: data.page, bid: data.id }, signal },
    )
  }

  public like(data: { id: Numeric }, signal?: AbortSignal): Promise<MutationResult> {
    return this.sdk.requester.request('post', this.sdk.config.apiPath.forum.like, sMutationResult, {
      body: jsonToFormData({ id: data.id, like_type: 'blog' }),
      signal,
    })
  }

  public sendComment(
    data: { id: Numeric; parentCommentId?: Numeric; content: string },
    signal?: AbortSignal,
  ): Promise<MutationResult> {
    return this.sdk.requester.request(
      'post',
      this.sdk.config.apiPath.forum.comment,
      sMutationResult,
      {
        body: jsonToFormData({
          bid: data.id,
          comment_id: data.parentCommentId,
          comment: data.content,
        }),
        signal,
      },
    )
  }
}