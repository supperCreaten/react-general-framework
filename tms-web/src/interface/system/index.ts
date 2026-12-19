import type { TablePageResult } from "@/interface/common"

/** 用户详情 */
export interface UserDetail {
  nickName?: string
  deptId?: string
  deptName?: string
  phone?: string
  /** 若依字段；与 phone 二选一或同时返回 */
  phonenumber?: string
  email?: string
  account?: string
  userName?: string
  sex?: string
  status?: string
  postId?: string
  roleIds?: Array<string>
  remark?: string
  companyType?: string
  companyId?: string
  companyName?: string
}

/** 头像上传结果 */
export interface UserAvatarResult {
  imgUrl?: string
  url?: string
}

/** 角色详情 */
export interface RoleDetail {
  roleCode?: string
  roleKey?: string
  roleName?: string
  status?: string
  roleSort?: number
  orderNum?: number
  remark?: string
  companyType?: string
  companyId?: string
  companyName?: string
}

/** 角色已勾选菜单 */
export interface RoleMenuConfig {
  checkedKeys?: Array<string>
  menus?: MenuTreeNode[]
}

/** 角色已关联用户（含授权用户列表行） */
export interface RoleUserRow {
  userId: string
  userName?: string
  account?: string
  nickName?: string
}

export type RoleUserConfig = TablePageResult<RoleUserRow> | RoleUserRow[]

/** 部门详情 */
export interface DeptDetail {
  parentId?: string
  parentName?: string
  deptName?: string
  orderNum?: number
  leader?: string
  phone?: string
  email?: string
  status?: string
  companyType?: string
  companyId?: string
  companyName?: string
}

/** 岗位详情 */
export interface PostDetail {
  postName?: string
  postCode?: string
  deptId?: string
  deptName?: string
  postSort?: number
  status?: string
  remark?: string
  companyType?: string
  companyId?: string
  companyName?: string
}

/** 菜单详情 */
export interface MenuDetail {
  parentId?: string
  parentName?: string
  menuType?: string
  icon?: string
  menuName?: string
  orderNum?: number
  path?: string
  perms?: string
  /** 按钮标识 btn_key（仅按钮类型） */
  btnKey?: string
  isFrame?: string
  visible?: string
  hidden?: string
  status?: string
  isCache?: string
  keepAlive?: string
}

/** 字典项（按编码查询，也用于字典详情里的明细） */
export interface DictItem {
  dictLabel?: string
  dictValue?: string
  status?: string
  id?: string
  dictId?: string
}

/** 字典详情 */
export interface DictDetail {
  dictId?: string
  dictName?: string
  dictCode?: string
  status?: string
  remark?: string
  items?: DictItem[]
  createTime?: string
}

/** 字典列表行 */
export interface DictRow {
  dictId: string
  dictName?: string
  dictCode?: string
  status?: string
  remark?: string
  createTime?: string
}

export interface DictDialogState {
  visible: boolean
  title: string
  dictId?: string
}

export interface AddDictProps {
  visible: boolean
  title: string
  dictId?: string
  onClose: (changed?: boolean) => void
}

/** 登录日志详情 / 列表行 */
export interface LoginLogDetail {
  infoId?: string
  userName?: string
  status?: string
  ipaddr?: string
  loginLocation?: string
  browser?: string
  os?: string
  userAgent?: string
  clientType?: string
  msg?: string
  loginTime?: string
}

/** 操作日志详情 / 列表行 */
export interface OperLogDetail {
  operId?: string
  title?: string
  businessType?: string
  method?: string
  requestMethod?: string
  operatorType?: string
  operName?: string
  deptName?: string
  operUrl?: string
  operIp?: string
  operLocation?: string
  operParam?: string
  jsonResult?: string
  changeDiff?: string
  status?: string
  errorMsg?: string
  operTime?: string
  costTime?: string
  userAgent?: string
}

/** 用户画像详情 */
export type UserProfileDetail = Record<string, unknown>

/** 库房详情 */
export type HouseDetail = Record<string, unknown>

/** 统一部门树节点 */
export interface DeptTreeNode {
  deptId: string
  deptName: string
  hasChildren?: boolean
  children?: DeptTreeNode[] | boolean
}

/** 统一菜单树节点 */
export interface MenuTreeNode {
  menuId: string
  menuName: string
  parentId?: string
  children?: MenuTreeNode[] | boolean
  [key: string]: unknown
}

/** 用户列表行 */
export interface UserRow {
  userId: string
  userName?: string
  account?: string
  nickName?: string
  deptName?: string
  postName?: string
  companyType?: string
  companyName?: string
  phone?: string
  /** 若依字段；与 phone 二选一或同时返回 */
  phonenumber?: string
  status?: string
  createTime?: string
}

export interface UserDialogState {
  visible: boolean
  title: string
  userId?: string
  defaultDeptId?: string
  defaultDeptName?: string
}

export interface UserAuthDialogState {
  visible: boolean
  userId?: string
  userName?: string
}

export interface ResetPwdDialogState {
  visible: boolean
  userId?: string
  userName?: string
  account?: string
}

export interface UserPageState {
  deptKeyword: string
  deptTree: DeptTreeNode[]
  selectedDeptId?: string
  selectedKeys: Array<string>
  userDialog: UserDialogState
  authDialog: UserAuthDialogState
  resetPwdDialog: ResetPwdDialogState
}

export interface OptionItem {
  label: string
  value: string
}

export interface UserFormValues {
  nickName?: string
  deptId?: string
  deptName?: string
  phone?: string
  email?: string
  account?: string
  sex?: string
  status?: string
  postId?: string
  roleIds?: Array<string>
  remark?: string
  password?: string
  companyType?: string
  companyId?: string
  companyName?: string
}

export interface AddUserState {
  loading: boolean
  deptTree: DeptTreeNode[]
  postOptions: OptionItem[]
  roleOptions: OptionItem[]
}

export interface AddUserProps {
  visible: boolean
  title: string
  userId?: string
  defaultDeptId?: string
  defaultDeptName?: string
  onClose: (changed?: boolean) => void
}

export interface RoleOption {
  roleId: string
  roleName?: string
  roleKey?: string
}

export interface AuthRoleProps {
  visible: boolean
  userId?: string
  userName?: string
  onClose: (changed?: boolean) => void
}

export interface AuthRoleState {
  loading: boolean
  roleIds: Array<string>
  roleOptions: RoleOption[]
}

export interface ResetPwdFormValues {
  password?: string
  confirmPassword?: string
}

export interface ResetPwdProps {
  visible: boolean
  userId?: string
  userName?: string
  account?: string
  onClose: (changed?: boolean) => void
}

export interface DeptRow {
  deptId: string
  deptName?: string
  orderNum?: number
  status?: string
  createTime?: string
  children?: DeptRow[]
  [key: string]: unknown
}

export interface DeptDialogState {
  visible: boolean
  title: string
  deptId?: string
  parentId?: string
  parentName?: string
}

export interface DeptFormValues {
  parentId?: string
  parentName?: string
  deptName?: string
  orderNum?: number
  leader?: string
  phone?: string
  email?: string
  status?: string
  companyType?: string
  companyId?: string
  companyName?: string
}

export interface AddDeptProps {
  visible: boolean
  title: string
  deptId?: string
  parentId?: string
  parentName?: string
  onClose: (changed?: boolean) => void
}

export interface MenuRow {
  menuId: string
  menuName?: string
  orderNum?: number
  path?: string
  menuType?: string
  status?: string
  icon?: string
  perms?: string
  btnKey?: string
  children?: MenuRow[]
  [key: string]: unknown
}

export interface MenuDialogState {
  visible: boolean
  title: string
  menuId?: string
  parentId?: string
  parentName?: string
}

export interface MenuFormValues {
  parentId?: string
  parentName?: string
  menuType?: string
  icon?: string
  menuName?: string
  orderNum?: number
  path?: string
  perms?: string
  btnKey?: string
  isFrame?: string
  hidden?: string
  keepAlive?: string
  status?: string
}

export interface AddMenuProps {
  visible: boolean
  title: string
  menuId?: string
  parentId?: string
  parentName?: string
  onClose: (changed?: boolean) => void
}

export interface PostRow {
  postId: string
  postName?: string
  postCode?: string
  deptName?: string
  postSort?: number
  status?: string
  createTime?: string
  companyType?: string
  companyName?: string
}

export interface PostDialogState {
  visible: boolean
  title: string
  postId?: string
}

export interface PostFormValues {
  postName?: string
  postCode?: string
  deptId?: string
  deptName?: string
  postSort?: number
  status?: string
  remark?: string
  companyType?: string
  companyId?: string
  companyName?: string
}

export interface AddPostProps {
  visible: boolean
  title: string
  postId?: string
  onClose: (changed?: boolean) => void
}

export interface RoleRow {
  roleId: string
  roleName?: string
  roleKey?: string
  roleSort?: number
  status?: string
  createTime?: string
  remark?: string
  [key: string]: unknown
}

export interface RoleDialogState {
  visible: boolean
  title: string
  roleId?: string
}

export interface RoleAuthDialogState {
  visible: boolean
  roleId?: string
  roleName?: string
}

export interface AddRoleProps {
  visible: boolean
  title: string
  roleId?: string
  onClose: (changed?: boolean) => void
}

export interface AddRoleState {
  loading: boolean
  menuTree: MenuTreeNode[]
  checkedKeys: Array<string>
}

export interface AuthUserProps {
  visible: boolean
  roleId?: string
  roleName?: string
  onClose: (changed?: boolean) => void
}

/** @deprecated 请使用 RoleUserRow */
export type AuthUserRow = RoleUserRow
