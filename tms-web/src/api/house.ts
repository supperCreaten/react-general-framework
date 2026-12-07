import type { TablePageResult } from "@/interface/hooks"
import type { TableRowData } from "tdesign-react"
import request from "@/utils/service"

/** 房屋信息分页查询 */
export const getHousePageQuery = <T extends TableRowData>(data: Record<string, unknown>) =>
  request.post<TablePageResult<T>>("/api/house/pageQuery", data)

/** 新增房屋 */
export const insertHouse = <T = unknown>(data: Record<string, unknown>) =>
  request.post<T>("/api/house/insert", data)

/** 更新房屋信息 */
export const updateHouse = <T = unknown>(data: Record<string, unknown>) =>
  request.post<T>("/api/house/update", data)

/** 根据房屋 ID 查询详情 */
export const getHouseDetail = <T = unknown>(id: string) =>
  request.post<T>(`/api/house/queryById/${id}`)

/** 批量删除房屋 */
export const deleteHouse = <T = unknown>(data: string[]) =>
  request.post<T>("/api/house/delete", data)
