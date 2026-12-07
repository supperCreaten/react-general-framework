import request from "@/utils/service"

/** 菜单列表（分页/条件查询） */
export const getMenus = <T = unknown>(data?: Record<string, unknown>) =>
  request.post<T>("/api/menu/pageQuery", data ?? {})

/** 根据菜单 ID 获取详情 */
export const getMenuDetail = <T = unknown>(params: { menuId: string }) =>
  request.get<T>("/api/menu/detail", { params })

/** 新增菜单 */
export const insertMenu = <T = unknown>(data: Record<string, unknown>) =>
  request.post<T>("/api/menu/insert", data)

/** 更新菜单信息 */
export const updateMenu = <T = unknown>(data: Record<string, unknown>) =>
  request.post<T>("/api/menu/update", data)

/** 删除菜单 */
export const deleteMenu = <T = unknown>(params: { menuId: string }) =>
  request.get<T>("/api/menu/delete", { params })
