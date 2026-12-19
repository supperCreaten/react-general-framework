import { useCallback, useEffect, useMemo, useReducer } from "react"
import { Card, Col, Form, InputNumber, Loading, Row, Switch, Tree } from "tdesign-react"
import { getMenuConfig, getRoleDetail, insertRole, updateRole } from "@/api/role"
import BasicDialog from "@/components/BasicDialog"
import BasicForm from "@/components/BasicForm"
import type { AddRoleProps, FormConfig, MenuTreeNode } from "@/interface"
import { pickFormValues } from "@/utils/form"
import { asStringKeys, showMessage } from "@/utils/methods"
import InputText from "@/components/InputText"
import { getRoleMenuTree } from "../menuTreeCache"

export type { AddRoleProps } from "@/interface"

function toMenuIds(keys: string[]): string[] {
  return keys.filter(Boolean)
}

/** 懒加载时 children 可能是 true，只有节点数组才继续向下取值。 */
function childNodes(node?: MenuTreeNode): MenuTreeNode[] {
  const children = node?.children
  return Array.isArray(children) ? children : []
}

/** 收集勾选项的全部祖先 menuId，用于展开父级以便回显 */
function collectExpandKeys(
  nodes: MenuTreeNode[] = [],
  checked: Set<string>,
  parentIds: string[] = [],
  result: Set<string> = new Set(),
): Set<string> {
  for (const node of nodes) {
    const id = `${node?.menuId}`
    const children = childNodes(node)
    if (checked.has(id) || children.some((child) => hasCheckedDescendant(child, checked))) {
      parentIds.forEach((pid) => result.add(pid))
      result.add(id)
    }
    if (children.length) {
      collectExpandKeys(children, checked, [...parentIds, node.menuId], result)
    }
  }
  return result
}

function hasCheckedDescendant(node: MenuTreeNode, checked: Set<string>): boolean {
  if (checked.has(`${node?.menuId}`)) return true
  const children = childNodes(node)
  return children.some((child) => hasCheckedDescendant(child, checked))
}

/**
 * 勾选节点 + 其全部祖先。半选时父节点不一定在 value 中，提交需补齐以便侧栏路由成层。
 *
 * @param nodes 菜单树
 * @param checkedKeys 当前勾选值
 * @returns 去重后的 menuId 列表
 */
function collectCheckedWithAncestors(nodes: MenuTreeNode[] = [], checkedKeys: string[]): string[] {
  const checked = new Set(checkedKeys.filter(Boolean))
  const result = new Set(checked)

  const walk = (list: MenuTreeNode[], parents: string[]) => {
    for (const node of list) {
      const id = `${node?.menuId}`
      const children = childNodes(node)
      if (checked.has(id)) {
        parents.forEach((pid) => result.add(pid))
      }
      if (children.length) {
        walk(children, [...parents, id])
      }
    }
  }

  walk(nodes, [])
  return Array.from(result)
}

/**
 * 在菜单树中查找节点。
 *
 * @param nodes 菜单树
 * @param id menuId
 * @returns 节点或 null
 */
function findMenuNode(nodes: MenuTreeNode[] = [], id: string): MenuTreeNode | null {
  for (const node of nodes) {
    if (`${node?.menuId}` === id) return node
    const found = findMenuNode(childNodes(node), id)
    if (found) return found
  }
  return null
}

/**
 * 父子联动回显规范化：只保留叶子（或无子节点）勾选。
 * 丢弃「仅有父 id、无子孙 id」的父节点，避免联动把未授权子节点全部勾上；
 * 父级全选 / 半选由 Tree 根据子节点自行计算。
 *
 * @param tree 菜单树
 * @param keys 接口返回的勾选 id
 * @returns 适合联动 Tree 的 value
 */
function normalizeCheckedKeysForCascade(tree: MenuTreeNode[], keys: string[]): string[] {
  const checked = new Set(keys.filter(Boolean))
  const result: string[] = []

  for (const id of checked) {
    const node = findMenuNode(tree, id)
    if (!node) {
      result.push(id)
      continue
    }
    const children = childNodes(node)
    if (children.length === 0) {
      result.push(id)
    }
  }

  return result
}

type AddRoleState = {
  menuTree: MenuTreeNode[]
  checkedKeys: string[]
  expandedKeys: string[]
  treeLoading: boolean
  loading: boolean
  submitting: boolean
}

const initialAddRoleState: AddRoleState = {
  menuTree: [],
  checkedKeys: [],
  expandedKeys: [],
  treeLoading: false,
  loading: false,
  submitting: false,
}

function addRoleReducer(state: AddRoleState, patch: Partial<AddRoleState>): AddRoleState {
  return { ...state, ...patch }
}

/**
 * 角色新增 / 修改弹窗（含菜单权限树）。
 *
 * @param props 弹窗参数与 roleId
 * @returns 角色表单弹窗 JSX
 */
export default function AddRole(props: AddRoleProps) {
  const { visible, title, roleId, onClose } = props
  const [form] = Form.useForm()
  const [state, dispatch] = useReducer(addRoleReducer, initialAddRoleState)
  const { menuTree, checkedKeys, expandedKeys, treeLoading, loading, submitting } = state
  const isEdit = title === "修改角色"

  const formConfig = useMemo(
    (): FormConfig[] => [
      {
        label: "角色编码",
        name: "roleCode",
        colProps: { span: 12 },
        component: (
          <InputText disabled placeholder={isEdit ? "角色编码" : "保存后自动生成数字编号"} />
        ),
      },
      {
        label: "权限字符",
        name: "roleKey",
        colProps: { span: 12 },
        rules: [{ required: true, message: "请输入权限字符" }],
        component: <InputText clearable placeholder="如 admin、dispatcher" />,
      },
      {
        label: "角色名称",
        name: "roleName",
        colProps: { span: 12 },
        rules: [{ required: true, message: "请输入角色名称" }],
        component: <InputText clearable placeholder="请输入角色名称" />,
      },
      {
        label: "排序",
        name: "roleSort",
        colProps: { span: 12 },
        component: <InputNumber min={0} theme="normal" className="w-full" placeholder="请输入排序" />,
      },
      {
        label: "状态",
        name: "status",
        colProps: { span: 12 },
        component: <Switch label={["启用", "停用"]} />,
      },
      {
        label: "备注",
        name: "remark",
        colProps: { span: 12 },
        component: <InputText clearable maxlength={500} placeholder="请输入备注" />,
      },
    ],
    [isEdit],
  )

  const loadMenuConfig = useCallback(async (tree: MenuTreeNode[]) => {
    if (!roleId) return
    try {
      const res =
        (await getMenuConfig<{ checkedKeys?: string[] }>({ roleId })) || {}
      const keys = asStringKeys(res?.checkedKeys)
      const expandSet = collectExpandKeys(tree, new Set(keys))
      dispatch({
        checkedKeys: normalizeCheckedKeysForCascade(tree, keys),
        expandedKeys: Array.from(expandSet),
      })
    } catch {
      dispatch({ checkedKeys: [], expandedKeys: [] })
    }
  }, [roleId])

  useEffect(() => {
    if (!visible) return
    const init = async () => {
      dispatch({ loading: true })
      try {
        const tree = await getRoleMenuTree(true, isEdit ? roleId : undefined)
        dispatch({ menuTree: tree })
        const roleFormInitial = {
          roleCode: "",
          roleKey: "",
          roleName: "",
          status: true,
          roleSort: 0,
          remark: "",
        }
        form.reset()
        form.setFieldsValue({ ...roleFormInitial })
        if (!isEdit || !roleId) {
          dispatch({ checkedKeys: [], expandedKeys: [] })
          return
        }
        const data =
          (await getRoleDetail<{
            roleCode?: string
            roleKey?: string
            roleName?: string
            status?: string
            roleSort?: number
            orderNum?: number
            remark?: string
          }>({ roleId })) || {}
        const values = pickFormValues(roleFormInitial, data as Record<string, unknown>, {
          skip: ["status", "roleSort"],
        })
        // Switch 要 boolean；排序兼容 orderNum（非类型转换，按字段语义取值）
        values.status = data?.status === "0"
        values.roleSort = data?.roleSort != null ? data.roleSort : data?.orderNum != null ? data.orderNum : 0
        form.setFieldsValue(values)
        await loadMenuConfig(tree)
      } finally {
        dispatch({ loading: false })
      }
    }
    void init()
  }, [visible, roleId, isEdit, form, loadMenuConfig])

  const handleSubmit = async () => {
    const validate = await form.validate()
    if (validate !== true) return
    if (!checkedKeys.length) {
      showMessage("请选择菜单权限", "warning")
      return
    }
    dispatch({ submitting: true })
    try {
      const values = form.getFieldsValue(true) as {
        roleCode?: string
        roleKey?: string
        roleName?: string
        status?: boolean
        roleSort?: number
        remark?: string
      }
      const params: Record<string, unknown> = {
        roleName: values.roleName,
        roleKey: values.roleKey?.trim(),
        status: values.status ? "0" : "1",
        roleSort: values.roleSort ?? 0,
        remark: values.remark ?? "",
        // 半选父节点可能不在 value 中，提交时补齐祖先保证菜单可路由
        menuIds: toMenuIds(collectCheckedWithAncestors(menuTree, checkedKeys)),
      }
      if (isEdit) {
        // 编辑不改角色编码，权限字符随表单提交
        await updateRole({ ...params, roleId })
      } else {
        // 新增不传 roleCode，由后端自动生成数字编号
        await insertRole(params)
      }
      showMessage(`${title}成功`, "success")
      onClose(true)
    } finally {
      dispatch({ submitting: false })
    }
  }

  return (
    <BasicDialog
      visible={visible}
      header={title}
      width={980}
      confirmLoading={submitting}
      onClose={() => onClose()}
      onConfirm={() => void handleSubmit()}
    >
      <Loading loading={loading} showOverlay>
        <Row gutter={16}>
          <Col span={5}>
            <Card title="基本信息" bordered className="h-full">
              <BasicForm form={form} formConfig={formConfig} labelWidth={80} labelAlign="right" />
            </Card>
          </Col>
          <Col span={7}>
            <Card title="菜单权限" bordered className="h-full">
              <Loading loading={treeLoading}>
                <div className="h-80 overflow-auto rounded border border-(--td-component-border) bg-(--td-bg-color-container) p-2">
                  <Tree
                    data={menuTree}
                    checkable
                    value={checkedKeys}
                    expanded={expandedKeys}
                    keys={{ label: "menuName", value: "menuId", children: "children" }}
                    valueMode="all"
                    onChange={(value) => dispatch({ checkedKeys: asStringKeys(value) })}
                    onExpand={(value) => dispatch({ expandedKeys: asStringKeys(value) })}
                  />
                </div>
              </Loading>
            </Card>
          </Col>
        </Row>
      </Loading>
    </BasicDialog>
  )
}
