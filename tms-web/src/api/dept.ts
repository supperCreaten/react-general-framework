import request from "@/utils/service"

/** 部门列表（支持懒加载/条件查询） */
export const getDepts = <T = unknown>(data?: Record<string, unknown>) =>
  request.post<T>("/api/dept/pageQuery", data ?? {})

/** 根据部门 ID 获取详情 */
export const getDeptDetail = <T = unknown>(params: { deptId: string }) =>
  request.get<T>("/api/dept/detail", { params })

/** 新增部门 */
export const insertDept = <T = unknown>(data: Record<string, unknown>) =>
  request.post<T>("/api/dept/insert", data)

/** 更新部门信息 */
export const updateDept = <T = unknown>(data: Record<string, unknown>) =>
  request.post<T>("/api/dept/update", data)

/** 删除部门 */
export const deleteDept = <T = unknown>(params: { deptId: string }) =>
  request.get<T>("/api/dept/delete", { params })
