/** 房屋列表行 */
export type HouseRow = {
  id: string
  houseName?: string
  address?: string
  status?: string
  remark?: string
  createTime?: string
  updateTime?: string
  [key: string]: unknown
}

/** 房屋详情 */
export type HouseDetail = HouseRow