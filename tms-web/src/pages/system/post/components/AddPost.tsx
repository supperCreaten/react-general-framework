import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import InputText from "@/components/InputText"
import { Form, InputNumber, Radio } from "tdesign-react"
import { getDepts } from "@/api/dept"
import { getPostDetail, insertPost, updatePost } from "@/api/post"
import BasicDialog from "@/components/BasicDialog"
import LazyNameTreeSelect from "@/components/LazyNameTreeSelect"
import BasicForm from "@/components/BasicForm"
import type { AddPostProps, DeptTreeNode, FormConfig, PostDetail, PostFormValues } from "@/interface"
import { showMessage } from "@/utils/methods"
import { markLazyChildren } from "@/utils/tree/lazy"

const STATUS_OPTIONS = [
  { label: "正常", value: "0" },
  { label: "停用", value: "1" },
]

const initialValues: PostFormValues = {
  postSort: 0,
  status: "0",
  remark: "",
}

type FormInstance = ReturnType<typeof Form.useForm>[0]

function asOptionValue(value?: string, fallback = "0") {
  return value == null || value === "" ? fallback : `${value}`
}

function toLazyDeptNodes(list: DeptTreeNode[] = []): DeptTreeNode[] {
  return markLazyChildren(list as unknown as Array<Record<string, unknown>>, { idKey: "deptId" }) as unknown as DeptTreeNode[]
}

async function loadDeptChildren(parentId: string) {
  const data = await getDepts({ lazy: true, parentId, status: "0" })
  return toLazyDeptNodes(Array.isArray(data) ? (data as unknown as DeptTreeNode[]) : [])
}

function mapDetailToForm(data?: PostDetail): PostFormValues {
  return {
    postName: data?.postName,
    postCode: data?.postCode,
    deptId: data?.deptId != null && data.deptId !== "" ? data.deptId : undefined,
    deptName: data?.deptName,
    postSort: data?.postSort ?? 0,
    status: asOptionValue(data?.status, "0"),
    remark: data?.remark ?? "",
  }
}

/** 部门树状态内聚，打开下拉才拉根，不拖动 formConfig */
function DeptSelect({ form }: { form: FormInstance }) {
  const deptId = Form.useWatch("deptId", form) as string | undefined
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
      nodeId={deptId}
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

export type { AddPostProps } from "@/interface"

/**
 * 岗位新增 / 修改弹窗（共用）。
 *
 * @param props 弹窗参数与 postId
 * @returns 岗位表单弹窗 JSX
 */
export default function AddPost(props: AddPostProps) {
  const { visible, title, postId, onClose } = props
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const isEdit = Boolean(postId) && title.includes("修改")

  const formConfig = useMemo(
    (): FormConfig[] => [
      {
        label: "岗位名称",
        name: "postName",
        colProps: { span: 12 },
        rules: [{ required: true, message: "请输入岗位名称" }],
        component: <InputText clearable placeholder="请输入岗位名称" />,
      },
      {
        label: "岗位编码",
        name: "postCode",
        colProps: { span: 12 },
        rules: [{ required: true, message: "请输入岗位编码" }],
        component: <InputText clearable placeholder="请输入岗位编码" />,
      },
      {
        label: "归属部门",
        name: "deptName",
        colProps: { span: 12 },
        rules: [{ required: true, message: "请选择归属部门" }],
        component: <DeptSelect form={form} />,
      },
      {
        label: "岗位顺序",
        name: "postSort",
        colProps: { span: 12 },
        rules: [{ required: true, message: "请输入岗位顺序" }],
        component: <InputNumber min={0} theme="normal" className="w-full" placeholder="请输入岗位顺序" />,
      },
      {
        label: "岗位状态",
        name: "status",
        colProps: { span: 12 },
        component: <Radio.Group options={STATUS_OPTIONS} />,
      },
      {
        label: "备注",
        name: "remark",
        colProps: { span: 12 },
        component: <InputText textarea maxlength={200} placeholder="备注" autosize={{ minRows: 3, maxRows: 5 }} />,
      },
    ],
    [form],
  )

  useEffect(() => {
    if (!visible) return
    const init = async () => {
      setLoading(true)
      try {
        form.reset()
        form.setFieldsValue({ ...initialValues })
        if (!isEdit || !postId) return
        const data = await getPostDetail({ postId })
        form.setFieldsValue(mapDetailToForm(data || {}))
      } finally {
        setLoading(false)
      }
    }
    void init()
  }, [visible, postId, isEdit, form])

  const handleSubmit = async () => {
    const validate = await form.validate()
    if (validate !== true) return
    setSubmitting(true)
    try {
      const values = form.getFieldsValue(true) as PostFormValues
      const payload: Record<string, unknown> = {
        ...(isEdit && postId ? { postId } : {}),
        postName: values.postName,
        postCode: values.postCode?.trim(),
        deptId: values.deptId,
        deptName: values.deptName,
        postSort: values.postSort ?? 0,
        status: values.status ?? "0",
        remark: values.remark ?? "",
      }
      if (isEdit) {
        await updatePost(payload)
      } else {
        await insertPost(payload)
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
      width={520}
      confirmLoading={submitting}
      onClose={() => onClose()}
      onConfirm={() => void handleSubmit()}
    >
      <div className={loading ? "pointer-events-none opacity-60" : undefined}>
        <BasicForm form={form} formConfig={formConfig} labelWidth={90} gutter={[16, 0]} reserveErrorSpace />
      </div>
    </BasicDialog>
  )
}
