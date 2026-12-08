import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import InputText from "@/components/InputText"
import { Form, Radio, Select } from "tdesign-react"
import { getDepts } from "@/api/dept"
import { getPostList } from "@/api/post"
import { getRoleList } from "@/api/role"
import { getUserDetail, insertUser, updateUser } from "@/api/user"
import BasicDialog from "@/components/BasicDialog"
import LazyNameTreeSelect from "@/components/LazyNameTreeSelect"
import BasicForm from "@/components/BasicForm"
import PasswordStrengthHelp from "@/components/PasswordStrengthHelp"
import { validatePasswordStrength } from "@/components/PasswordStrength/validate"
import type {
  AddUserProps,
  DeptTreeNode,
  FormConfig,
  OptionItem,
  UserDetail,
  UserFormValues,
} from "@/interface"
import { pickFormValues, showMessage } from "@/utils/methods"
import { markLazyChildren } from "@/utils/tree/lazy"

const SELECT_SCROLL = { type: "virtual" as const }

const SEX_OPTIONS = [
  { label: "男", value: "男" },
  { label: "女", value: "女" },
  { label: "未知", value: "未知" },
]

const STATUS_OPTIONS = [
  { label: "正常", value: "0" },
  { label: "停用", value: "1" },
]

const initialValues: UserFormValues = {
  nickName: "",
  deptId: undefined,
  deptName: "",
  phone: "",
  email: "",
  account: "",
  password: undefined,
  sex: "男",
  status: "0",
  postId: undefined,
  roleIds: [],
  remark: "",
}

type FormInstance = ReturnType<typeof Form.useForm>[0]

function toLazyDeptNodes(list: DeptTreeNode[] = []): DeptTreeNode[] {
  return markLazyChildren(list as unknown as Array<Record<string, unknown>>, { idKey: "deptId" }) as unknown as DeptTreeNode[]
}

const loadDeptChildren = async (parentId: string | number) => {
  const data = await getDepts({ lazy: true, parentId: `${parentId}`, status: "0" })
  return toLazyDeptNodes(Array.isArray(data) ? (data as unknown as DeptTreeNode[]) : [])
}

function mapDetailToForm(data?: UserDetail): UserFormValues {
  const src = (data || {}) as Record<string, unknown>
  const values = pickFormValues(initialValues, src, { skip: ["password"] })
  // 别名择一：不做类型转换，仅换字段来源
  if (!(src.phone != null && src.phone !== "") && src.phonenumber != null && src.phonenumber !== "") {
    values.phone = src.phonenumber as string
  }
  if (!(src.account != null && src.account !== "") && src.userName != null && src.userName !== "") {
    values.account = src.userName as string
  }
  if (Array.isArray(src.roleIds)) {
    values.roleIds = (src.roleIds as string[]).map((id) => id || "")
  }
  return values
}

/** 部门树状态内聚，避免 formConfig 依赖 deptTree */
function UserDeptSelect({
  form,
  value,
  onChange,
}: {
  form: FormInstance
  value?: string
  onChange?: (name: string) => void
}) {
  const [deptTree, setDeptTree] = useState<DeptTreeNode[]>([])
  const deptLoaded = useRef(false)

  const ensureRootLoaded = useCallback(() => {
    if (deptLoaded.current && deptTree.length) return
    void loadDeptChildren("0").then((list) => {
      deptLoaded.current = true
      setDeptTree(list)
    })
  }, [deptTree.length])

  return (
    <LazyNameTreeSelect
      value={value}
      onChange={(name) => {
        onChange?.(name)
        form.setFieldsValue({ postId: undefined })
      }}
      onNodeId={(id) => form.setFieldsValue({ deptId: id })}
      data={deptTree as never}
      idKey="deptId"
      nameKey="deptName"
      loadChildren={loadDeptChildren}
      placeholder="请选择归属部门"
      onPopupVisibleChange={(open) => {
        if (open) ensureRootLoaded()
      }}
    />
  )
}

/** 岗位下拉状态内聚，仅本组件随部门变化重渲 */
function UserPostSelect({ form }: { form: FormInstance }) {
  const selectedDeptId = Form.useWatch("deptId", form) as string | undefined
  const [postOptions, setPostOptions] = useState<OptionItem[]>([])

  useEffect(() => {
    const deptId = selectedDeptId ? `selectedDeptId` : ""
    if (!deptId) {
      setPostOptions([])
      return
    }
    let cancelled = false
    void (async () => {
      try {
        const postRes = await getPostList<{ postId: string; postName: string }>({
          pageNum: 1,
          pageSize: 500,
          status: "0",
          deptId,
        })
        if (cancelled) return
        const posts = Array.isArray(postRes?.rows) ? postRes.rows : []
        setPostOptions(posts.map((item) => ({ label: item.postName, value: item.postId })))
      } catch {
        if (!cancelled) setPostOptions([])
      }
    })()
    return () => {
      cancelled = true
    }
  }, [selectedDeptId])

  return (
    <Select
      clearable
      filterable
      placeholder={selectedDeptId ? "请选择岗位" : "请先选择归属部门"}
      disabled={!selectedDeptId}
      options={postOptions}
      scroll={SELECT_SCROLL}
    />
  )
}

/** 角色下拉挂载时加载一次，不拖动整表 formConfig */
function UserRoleSelect() {
  const [roleOptions, setRoleOptions] = useState<OptionItem[]>([])

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const roleRes = await getRoleList<{ roleId: string; roleName: string }>({
          pageNum: 1,
          pageSize: 500,
          status: "0",
        })
        if (cancelled) return
        const roles = Array.isArray(roleRes?.rows) ? roleRes.rows : []
        setRoleOptions(roles.map((item) => ({ label: item.roleName, value: item.roleId })))
      } catch {
        if (!cancelled) setRoleOptions([])
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <Select
      clearable
      filterable
      multiple
      placeholder="请选择"
      options={roleOptions}
      scroll={SELECT_SCROLL}
    />
  )
}

export type { AddUserProps } from "@/interface"

/**
 * 用户新增 / 修改弹窗（共用）。
 *
 * @param props 弹窗参数与默认部门
 * @returns 用户表单弹窗 JSX
 */
export default function AddUser(props: AddUserProps) {
  const { visible, title, userId, defaultDeptId, defaultDeptName, onClose } = props
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const isEdit = !!userId && title.includes("修改")

  const passwordRules = useMemo(
    () =>
      isEdit
        ? [
            { min: 6, message: "密码长度不能少于6位" },
            { max: 20, message: "密码长度不能超过20位" },
            {
              validator: (val: unknown) => !val || validatePasswordStrength(typeof val === "string" ? val : "").ok,
              message: "密码强度过弱，请包含大小写字母、数字或特殊字符",
            },
          ]
        : [
            { required: true, message: "请输入用户密码" },
            { min: 6, message: "密码长度不能少于6位" },
            { max: 20, message: "密码长度不能超过20位" },
            {
              validator: (val: unknown) => validatePasswordStrength(typeof val === "string" ? val : "").ok,
              message: "密码强度过弱，请包含大小写字母、数字或特殊字符",
            },
          ],
    [isEdit],
  )

  const formConfig = useMemo(
    (): FormConfig[] => [
      {
        label: "昵称",
        name: "nickName",
        colProps: { span: 6 },
        rules: [{ required: true, message: "请输入昵称" }],
        component: <InputText clearable placeholder="昵称" />,
      },
      {
        label: "归属部门",
        name: "deptName",
        colProps: { span: 6 },
        rules: [{ required: true, message: "请选择归属部门" }],
        component: <UserDeptSelect form={form} />,
      },
      {
        label: "手机号码",
        name: "phone",
        colProps: { span: 6 },
        rules: [
          { required: true, message: "请输入手机号码" },
          { pattern: /^1\d{10}$/, message: "请输入正确的手机号码" },
        ],
        component: <InputText clearable maxlength={11} placeholder="请输入手机号码" />,
      },
      {
        label: "邮箱",
        name: "email",
        colProps: { span: 6 },
        rules: [{ email: true, message: "请输入正确的邮箱地址" }],
        component: <InputText clearable placeholder="请输入邮箱" />,
      },
      {
        label: "账号",
        name: "account",
        colProps: { span: 6 },
        rules: [{ required: true, message: "请输入账号" }],
        component: <InputText clearable disabled={isEdit} placeholder="请输入账号" />,
      },
      {
        label: "用户密码",
        name: "password",
        colProps: { span: 6 },
        rules: passwordRules,
        help: <PasswordStrengthHelp form={form} />,
        component: (
          <InputText
            type="password"
            clearable
            autocomplete="new-password"
            placeholder={isEdit ? "不修改请留空" : "请输入 6-20 位密码"}
          />
        ),
      },
      {
        label: "用户性别",
        name: "sex",
        colProps: { span: 6 },
        component: <Select clearable placeholder="请选择" options={SEX_OPTIONS} />,
      },
      {
        label: "状态",
        name: "status",
        colProps: { span: 6 },
        component: <Radio.Group options={STATUS_OPTIONS} />,
      },
      {
        label: "岗位",
        name: "postId",
        colProps: { span: 6 },
        rules: [{ required: true, message: "请选择岗位" }],
        component: <UserPostSelect form={form} />,
      },
      {
        label: "角色",
        name: "roleIds",
        colProps: { span: 6 },
        component: <UserRoleSelect />,
      },
      {
        label: "备注",
        name: "remark",
        colProps: { span: 12 },
        component: (
          <InputText textarea maxlength={200} placeholder="请输入内容" autosize={{ minRows: 3, maxRows: 5 }} />
        ),
      },
    ],
    [form, isEdit, passwordRules],
  )

  useEffect(() => {
    if (!visible) return
    const init = async () => {
      setLoading(true)
      try {
        form.reset()
        form.setFieldsValue({
          ...initialValues,
          ...(defaultDeptId
            ? { deptId: defaultDeptId, deptName: defaultDeptName || "" }
            : {}),
        })

        if (!isEdit || !userId) return
        const detail = await getUserDetail({ userId })
        form.setFieldsValue(mapDetailToForm(detail || {}))
      } finally {
        setLoading(false)
      }
    }
    void init()
  }, [visible, userId, isEdit, defaultDeptId, defaultDeptName, form])

  const handleSubmit = async () => {
    const validate = await form.validate()
    if (validate !== true) return
    setSubmitting(true)
    try {
      const values = form.getFieldsValue(true) as UserFormValues
      const payload: Record<string, unknown> = {
        ...(isEdit && userId ? { userId } : {}),
        nickName: values.nickName?.trim(),
        deptId: values.deptId ?? "",
        deptName: values.deptName ?? "",
        phone: values.phone?.trim(),
        email: values.email?.trim() || undefined,
        account: values.account?.trim(),
        userName: values.account?.trim(),
        sex: values.sex || "男",
        status: values.status ?? "0",
        postId: values.postId ?? "",
        roleIds: values.roleIds ?? [],
        remark: values.remark ?? "",
      }
      if (!isEdit || values.password) {
        payload.password = values.password
      }
      if (isEdit) {
        await updateUser(payload)
      } else {
        await insertUser(payload)
      }
      showMessage(`${title}成功`, "success")
      onClose(true)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <BasicDialog
      visible={visible}
      header={title}
      width={760}
      confirmLoading={submitting}
      onClose={() => onClose()}
      onConfirm={() => void handleSubmit()}
    >
      <div className={loading ? "pointer-events-none opacity-60" : undefined}>
        <BasicForm
          form={form}
          formConfig={formConfig}
          labelWidth={90}
          gutter={[24, 0]}
          reserveErrorSpace
        />
      </div>
    </BasicDialog>
  )
}
