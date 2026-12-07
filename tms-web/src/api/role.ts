import type { TablePageResult } from "@/interface/hooks"
import type { MenuTreeNode } from "@/interface/system"
import type { TableRowData } from "tdesign-react"
import request from "@/utils/service"

/** 角色分页列表 */
export const getRoleList = <T extends TableRowData>(data: Record<string, unknown>) =>
  request.post<TablePageResult<T>>("/api/role/pageQuery", data)

/** 新增角色 */
export const insertRole = <T = unknown>(data: Record<string, unknown>) =>
  request.post<T>("/api/role/insert", data)

/** 更新角色信息 */
export const updateRole = <T = unknown>(data: Record<string, unknown>) =>
  request.post<T>("/api/role/update", data)

/** 启用或停用角色 */
export const updateRoleStatus = <T = unknown>(data: Record<string, unknown>) =>
  request.post<T>("/api/role/updateStatus", data)

/** 根据角色 ID 获取详情 */
export const getRoleDetail = <T = unknown>(params: { roleId: string }) =>
  request.get<T>("/api/role/detail", { params })

/** 角色授权菜单树：无权限模块不展示；有任一子权限则补全该菜单下全部节点 */
export const getRoleMenuTree = (params?: { roleId?: string }) =>
  request.get<MenuTreeNode[]>("/api/role/menuTree", { params })

/** 查询角色已配置的菜单权限 */
export const getMenuConfig = <T = unknown>(params: { roleId: string }) =>
  request.get<T>("/api/role/roleToMenu", { params })

/** 保存角色与菜单的关联权限 */
export const saveMenuToRole = <T = unknown>(data: Record<string, unknown>) =>
  request.post<T>("/api/role/saveMenuToRole", data)

/** 保存角色关联的用户 */
export const setUserConfig = <T = unknown>(data: Record<string, unknown>) =>
  request.post<T>("/api/role/saveUserToRole", data)

/** 查询角色已关联的用户 */
export const getUserConfig = <T = unknown>(params: { roleId: string }) =>
  request.get<T>("/api/role/roleToUser", { params })

/** 取消用户与角色的关联 */
export const cancelUserToRole = <T = unknown>(data: Record<string, unknown>) =>
  request.post<T>("/api/role/cancelUserToRole", data)

/** 删除角色 */
export const deleteRole = <T = unknown>(params: { roleId: string }) =>
  request.get<T>("/api/role/delete", { params })
