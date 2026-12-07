import { memo, useCallback, useEffect, useMemo, useState } from "react"
import { Form, InputNumber, Radio } from "tdesign-react"
import api from "@/api"
import BasicDialog from "@/components/BasicDialog"
import LazyNameTreeSelect from "@/components/LazyNameTreeSelect"
import BasicForm from "@/components/BasicForm"
import type {
  AddDeptProps,
  DeptDetail,
  DeptFormValues,
  DeptTreeNode,
  FormConfig,
} from "@/interface"
import { showMessage } from "@/utils/methods"
import { markLazyChildren } from "@/utils/tree/lazy"
import InputText from "@/components/InputText"

export type { DeptTreeNode } from "@/interface"

const STATUS_OPTIONS = [
  { label: "正常", value: "0" },
  { label: "停用", value: "1" },
]

const ROOT_DEPT_TREE: DeptTreeNode[] = [{ deptId: "0", deptName: "主类目", children: true }]

const initialValues: DeptFormValues = {
  parentId: "0",
  parentName: "主类目",
  orderNum: 0,
  status: "0",
}

function asOptionValue(value?: string | number, fallback = "0") {
  return value == null || value === "" ? fallback : `${value}`
}

function toLazyDeptNodes(list: DeptTreeNode[] = []): DeptTreeNode[] {
  return markLazyChildren(list as unknown as Array<Record<string, unknown>>, { idKey: "deptId" }) as unknown as DeptTreeNode[]
}

async function loadDeptChildren(parentId: string | number) {
  const data = await api.getDepts({ lazy: true, parentId })
  return toLazyDeptNodes(Array.isArray(data) ? (data as unknown as DeptTreeNode[]) : [])
}

function mapDetailToForm(data?: DeptDetail): DeptFormValues {
  const parentId = data?.parentId != null && data.parentId !== "" ? String(data.parentId) : "0"
  return {
    parentId,
    parentName: data?.parentName || (parentId === "0" ? "主类目" : ""),
    deptName: data?.deptName,
    orderNum: data?.orderNum ?? 0,
    leader: data?.leader || undefined,
    phone: data?.phone || undefined,
    email: data?.email || undefined,
    status: asOptionValue(data?.status, "0"),
  }
}

/** 独立读 parentId，避免整份 formConfig 因 parentId 变化重建 TreeSelect */
const ParentDeptSelect = memo(function ParentDeptSelect({
  form,
  loadChildren,
}: {
  form: ReturnType<typeof Form.useForm>[0]
  loadChildren: (parentId: string | number) => Promise<DeptTreeNode[]>
}) {
  const parentId = Form.useWatch("parentId", form) as string | undefined
  return (
    <LazyNameTreeSelect
      nodeId={parentId}
      onNodeId={(id) => form.setFieldsValue({ parentId: id })}
      data={ROOT_DEPT_TREE as never}
      idKey="deptId"
      nameKey="deptName"
      loadChildren={loadChildren}
      placeholder="选择上级部门"
    />
  )
})

export type { AddDeptProps } from "@/interface"

/**
 * 部门新增 / 修改弹窗（共用）。
 *
 * @param props 弹窗可见性、标题、部门 ID、父级信息及关闭回调
 * @returns 部门表单弹窗 JSX
 */
export default function AddDept(props: AddDeptProps) {
  const { visible, title, deptId, parentId, parentName, onClose } = props
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const isEdit = Boolean(deptId) && title.includes("修改")

  const loadChildren = useCallback((id: string | number) => loadDeptChildren(id), [])

  const formConfig = useMemo(
    (): FormConfig[] => [
      {
        label: "上级部门",
        name: "parentName",
        colProps: { span: 12 },
        component: <ParentDeptSelect form={form} loadChildren={loadChildren} />,
      },
      {
        label: "部门名称",
        name: "deptName",
        colProps: { span: 6 },
        rules: [{ required: true, message: "请输入部门名称" }],
        component: <InputText clearable placeholder="请输入部门名称" />,
      },
      {
        label: "显示排序",
        name: "orderNum",
        colProps: { span: 6 },
        rules: [{ required: true, message: "请输入显示排序" }],
        component: <InputNumber min={0} theme="normal" placeholder="排序" className="w-full" />,
      },
      {
        label: "负责人",
        name: "leader",
        colProps: { span: 6 },
        component: <InputText clearable placeholder="请输入负责人" />,
      },
      {
        label: "联系电话",
        name: "phone",
        colProps: { span: 6 },
        component: <InputText clearable placeholder="请输入联系电话" />,
      },
      {
        label: "邮箱",
        name: "email",
        colProps: { span: 6 },
        component: <InputText clearable placeholder="请输入邮箱" />,
      },
      {
        label: "部门状态",
        name: "status",
        colProps: { span: 6 },
        component: <Radio.Group options={STATUS_OPTIONS} />,
      },
    ],
    [form, loadChildren],
  )

  useEffect(() => {
    if (!visible) return
    const init = async () => {
      setLoading(true)
      try {
        form.reset()
        form.setFieldsValue({ ...initialValues })
        if (parentId && !isEdit) {
          form.setFieldsValue({ parentId, parentName: parentName || "" })
        }
        if (!isEdit || !deptId) return
        const data = await api.getDeptDetail({ deptId })
        form.setFieldsValue(mapDetailToForm(data || {}))
      } finally {
        setLoading(false)
      }
    }
    void init()
  }, [visible, deptId, parentId, parentName, title, isEdit, form])

  const handleSubmit = async () => {
    const validate = await form.validate()
    if (validate !== true) return
    setSubmitting(true)
    try {
      const values = form.getFieldsValue(true) as DeptFormValues
      const payload: Record<string, unknown> = {
        ...(isEdit && deptId ? { deptId } : {}),
        parentId: values.parentId ?? "0",
        parentName: values.parentName ?? "主类目",
        deptName: values.deptName,
        orderNum: values.orderNum ?? 0,
        leader: values.leader ?? "",
        phone: values.phone ?? "",
        email: values.email ?? "",
        status: values.status ?? "0",
      }
      if (isEdit) {
        await api.updateDept(payload)
      } else {
        await api.insertDept(payload)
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
      width={720}
      confirmLoading={submitting}
      onClose={() => onClose()}
      onConfirm={() => void handleSubmit()}
    >
      <div className={loading ? "pointer-events-none opacity-60" : undefined}>
        <BasicForm form={form} formConfig={formConfig} labelWidth={90} gutter={[24, 0]} reserveErrorSpace />
      </div>
    </BasicDialog>
  )
}
