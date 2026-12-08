import { useMemo, useRef, useState } from "react"
import { useSelector } from "react-redux"
import { Button, DialogPlugin, Select, Tag, type TableProps } from "tdesign-react"
import { AddIcon } from "tdesign-icons-react"
import { deletePost, getPostList } from "@/api/post"
import BasicTable, { type BasicTableRef } from "@/components/BasicTable"
import SearchBox, { type SearchBoxRef } from "@/components/SearchBox"
import TableSection from "@/components/TableSection"
import type { FormConfig, PostDialogState, PostRow } from "@/interface"
import { getParams, showMessage } from "@/utils/methods"
import InputText from "@/components/InputText"
import AddPost from "./components/AddPost"

/**
 * 岗位管理分页列表页。
 *
 * @returns 岗位管理页 JSX
 */
export default function PostPage() {
  const searchRef = useRef<SearchBoxRef>(null)
  const tableRef = useRef<BasicTableRef<PostRow>>(null)
  const [dialog, setDialog] = useState<PostDialogState>({ visible: false, title: "" })
  const permissions = useSelector((state: { user: { permissions: string[] } }) => state.user.permissions)

  const formConfig = useMemo<FormConfig[]>(
    () => [
      {
        label: "岗位编码",
        name: "postCode",
        component: <InputText clearable placeholder="请输入岗位编码" />,
      },
      {
        label: "岗位名称",
        name: "postName",
        component: <InputText clearable placeholder="请输入岗位名称" />,
      },
      {
        label: "状态",
        name: "status",
        component: (
          <Select
            clearable
            placeholder="岗位状态"
            options={[
              { label: "正常", value: "0" },
              { label: "停用", value: "1" },
            ]}
          />
        ),
      },
    ],
    [],
  )

  const columns = useMemo<TableProps<PostRow>["columns"]>(
    () => [
      {
        title: "岗位编号",
        colKey: "postId",
        width: 100,
        align: "center",
        fixed: "left",
        cell: ({ row }) => row.postId || "-",
      },
      {
        title: "岗位编码",
        colKey: "postCode",
        align: "center",
        minWidth: 120,
        ellipsis: true,
        cell: ({ row }) => row.postCode || "-",
      },
      {
        title: "岗位名称",
        colKey: "postName",
        align: "center",
        minWidth: 140,
        ellipsis: true,
        cell: ({ row }) => row.postName || "-",
      },
      {
        title: "岗位排序",
        colKey: "postSort",
        width: 100,
        align: "center",
        cell: ({ row }) => row.postSort ?? "-",
      },
      {
        title: "状态",
        colKey: "status",
        width: 88,
        align: "center",
        cell: ({ row }) =>
          row.status === "0" ? (
            <Tag theme="primary" variant="light">
              正常
            </Tag>
          ) : (
            <Tag variant="light">停用</Tag>
          ),
      },
      {
        title: "创建时间",
        colKey: "createTime",
        align: "center",
        minWidth: 170,
        ellipsis: true,
        cell: ({ row }) => row.createTime || "-",
      },
      {
        title: "操作",
        colKey: "operation",
        width: 160,
        align: "center",
        fixed: "right",
        cell: ({ row }) => (
          <div className="flex flex-wrap items-center justify-center gap-1">
            {permissions.includes("system:post:edit") && (
              <Button
                theme="primary"
                variant="text"
                onClick={() =>
                  setDialog({ visible: true, title: "修改岗位", postId: row.postId })
                }
              >
                修改
              </Button>
            )}
            {permissions.includes("system:post:delete") && (
              <Button theme="danger" variant="text" onClick={() => handleDelete(row)}>
                删除
              </Button>
            )}
          </div>
        ),
      },
    ],
    [permissions],
  )

  const handleSearch = () => {
    void tableRef.current?.refresh({ resetCurrent: true })
  }

  const handleDelete = (row: PostRow) => {
    const dialogInstance = DialogPlugin.confirm({
      header: "提示",
      body: `是否确认删除岗位「${row.postName}」？`,
      onConfirm: async () => {
        try {
          await deletePost({ postId: row.postId })
          showMessage("删除成功", "success")
          dialogInstance.hide?.()
          void tableRef.current?.refresh()
        } catch {
          /* 请求层已提示 */
        }
      },
      onClose: () => dialogInstance.hide?.(),
    })
  }

  return (
    <TableSection>
      <TableSection.Header>
        <SearchBox ref={searchRef} formConfig={formConfig} onSearch={handleSearch} />
      </TableSection.Header>
      <TableSection.ToolbarRight>
        {permissions.includes("system:post:add") && (
          <Button
            theme="primary"
            icon={<AddIcon />}
            onClick={() => setDialog({ visible: true, title: "添加岗位" })}
          >
            新增
          </Button>
        )}
      </TableSection.ToolbarRight>
      <TableSection.Content>
        <BasicTable<PostRow>
          ref={tableRef}
          rowKey="postId"
          columns={columns}
          request={getPostList}
          searchParams={() => getParams(searchRef.current?.getFieldsValue(true) ?? {})}
          tableProps={{ tableLayout: "auto" }}
        />
        {dialog.visible && (
          <AddPost
            visible={dialog.visible}
            title={dialog.title}
            postId={dialog.postId}
            onClose={(submitted) => {
              setDialog({ visible: false, title: "" })
              if (submitted) void tableRef.current?.refresh()
            }}
          />
        )}
      </TableSection.Content>
    </TableSection>
  )
}
