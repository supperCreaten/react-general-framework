import type { TablePageResult } from "@/interface/hooks"
import type { TableRowData } from "tdesign-react"
import request from "@/utils/service"

/** 用户分页列表 */
export const getUserList = <T extends TableRowData>(data: Record<string, unknown>) =>
  request.post<TablePageResult<T>>("/api/user/pageQuery", data)

/** 根据用户 ID 获取详情 */
export const getUserDetail = <T = unknown>(params: { userId: string }) =>
  request.get<T>("/api/user/detail", { params })

/** 新增用户 */
export const insertUser = <T = unknown>(data: Record<string, unknown>) =>
  request.post<T>("/api/user/insert", data)

/** 更新用户信息 */
export const updateUser = <T = unknown>(data: Record<string, unknown>) =>
  request.post<T>("/api/user/update", data)

/** 启用或停用用户 */
export const updateUserStatus = <T = unknown>(data: Record<string, unknown>) =>
  request.post<T>("/api/user/updateStatus", data)

/** 重置用户密码 */
export const resetUserPassword = <T = unknown>(data: Record<string, unknown>) =>
  request.post<T>("/api/user/resetPassword", data)

/** 为用户分配角色 */
export const authUserRole = <T = unknown>(data: Record<string, unknown>) =>
  request.post<T>("/api/user/authRole", data)

/** 删除用户 */
export const deleteUser = <T = unknown>(params: { userId: string }) =>
  request.get<T>("/api/user/delete", { params })

/** 上传用户头像 */
export const uploadUserAvatar = <T = unknown>(data: FormData) =>
  request.post<T>("/api/user/avatar", data)
