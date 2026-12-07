import type { BasicContentProps } from "@/interface/components"
import { clsx } from "clsx"

export type { BasicContentProps }
/**
 * 页面主内容 flex 容器：默认 h-full 纵向布局。
 *
 * children 过高且需要底部 padding 可见时勿再套 h-full；需要内容区撑满高度时可对子级使用 h-full。
 *
 * @param props 子内容与样式 className
 * @returns 带 id basic-content 的根容器
 */
export function BasicContent(props: BasicContentProps) {
  const { children, className, style } = props
  return (
    <div
      id="basic-content"
      className={clsx("box-border flex h-full min-h-0 min-w-0 max-w-full flex-col p-2!", className)}
      style={{ ...style }}
    >
      {children}
    </div>
  )
}
