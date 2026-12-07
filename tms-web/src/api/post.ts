import type { TablePageResult } from "@/interface/hooks"
import type { TableRowData } from "tdesign-react"
import request from "@/utils/service"

/** 岗位分页列表 */
export const getPostList = <T extends TableRowData>(data: Record<string, unknown>) =>
  request.post<TablePageResult<T>>("/api/post/pageQuery", data)

/** 根据岗位 ID 获取详情 */
export const getPostDetail = <T = unknown>(params: { postId: string }) =>
  request.get<T>("/api/post/detail", { params })

/** 新增岗位 */
export const insertPost = <T = unknown>(data: Record<string, unknown>) =>
  request.post<T>("/api/post/insert", data)

/** 更新岗位信息 */
export const updatePost = <T = unknown>(data: Record<string, unknown>) =>
  request.post<T>("/api/post/update", data)

/** 删除岗位 */
export const deletePost = <T = unknown>(params: { postId: string }) =>
  request.get<T>("/api/post/delete", { params })
