import type { AxiosRequestConfig } from "axios"
import request from "@/utils/service"

/** 用户登录 */
export const login = <T = unknown>(data: Record<string, unknown>) =>
  request.post<T>("/api/login", data)

/** 获取当前用户有权限的路由菜单（鉴权链路勿被路由切换取消） */
export const getAuthMenus = <T = unknown>() =>
  request.get<T>("/api/authRoutes", { skipRouteCancel: true })

/** 获取当前登录用户信息（鉴权链路勿被路由切换取消） */
export const getUserInfo = <T = unknown>() =>
  request.get<T>("/api/userInfo", { skipRouteCancel: true })

/** 刷新访问令牌 */
export const refreshToken = <T = unknown>() =>
  request.get<T>("/api/refreshToken", { skipRouteCancel: true })

/** 退出登录 */
export const logout = <T = unknown>() =>
  request.post<T>("/api/logout", undefined, { skipRouteCancel: true })

/** 修改登录密码 */
export const changePassword = <T = unknown>(data: Record<string, unknown>) =>
  request.post<T>("/api/user/changePassword", data)

/** 个人中心：修改基本资料 */
export const updateProfile = <T = unknown>(data: Record<string, unknown>) =>
  request.put<T>("/api/user/profile", data)

/** 个人中心：修改密码 */
export const updateProfilePassword = <T = unknown>(data: {
  oldPassword: string
  newPassword: string
}) => request.put<T>("/api/user/profile/updatePwd", data)

/** 解密后端返回的敏感字段密文 */
export const decryptSensitive = <T = unknown>(data: { cipherText: string; secretKey: string }) =>
  request.post<T>("/api/decryptSensitive", data)

/** 通用文件上传 */
export const uploadApi = <T = unknown>(data: FormData, config?: AxiosRequestConfig) =>
  request.post<T>("/api/upload", data, config)
