import type { TablePageResult } from "@/interface/hooks"
import type { TableRowData } from "tdesign-react"
import request from "@/utils/service"

/** 用户档案分页查询 */
export const pageQueryProfile = <T extends TableRowData>(data: Record<string, unknown>) =>
  request.post<TablePageResult<T>>("/api/service/userProfile/pageQuery", data)

/** 为指定用户新增档案 */
export const insertProfile = <T = unknown>(id: string, data: Record<string, unknown>) =>
  request.post<T>(`/api/service/userProfile/insert/${id}`, data)

/** 更新指定用户的档案 */
export const updateProfile = <T = unknown>(id: string, data: Record<string, unknown>) =>
  request.post<T>(`/api/service/userProfile/update/${id}`, data)

/** 根据用户 ID 查询档案详情 */
export const queryByIdProfile = <T = unknown>(id: string, data: string) =>
  request.post<T>(`/api/service/userProfile/queryById/${id}`, data)

/** 删除用户档案 */
export const deleteProfile = <T = unknown>(data: Record<string, unknown>) =>
  request.post<T>("/api/service/userProfile/delete", data)
