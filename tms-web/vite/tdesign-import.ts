import type { Plugin } from "vite"

/**
 * 把 `import { Button, MessagePlugin } from 'tdesign-react'` 改写成深路径，
 * 避免加载 es/index.js 底部的全量 style side-effect。
 * 组件目录的 index.js 已自带 `import './style/css.js'`，无需再手工引样式。
 *
 * 不用 babel-plugin-import：该插件在 Vite+TSX 下会误改 MessagePlugin / 图标等。
 */

/** 导出名 → 组件目录（与 tdesign-react/es/index.js 对齐） */
const EXPORT_DIR: Record<string, string> = {
  Affix: "affix",
  Alert: "alert",
  Anchor: "anchor",
  AutoComplete: "auto-complete",
  HighlightOption: "auto-complete",
  Avatar: "avatar",
  AvatarGroup: "avatar",
  BackTop: "back-top",
  Badge: "badge",
  Breadcrumb: "breadcrumb",
  Button: "button",
  Calendar: "calendar",
  Card: "card",
  Cascader: "cascader",
  CascaderPanel: "cascader",
  Checkbox: "checkbox",
  Collapse: "collapse",
  ColorPicker: "color-picker",
  ColorPickerPanel: "color-picker",
  Comment: "comment",
  DatePicker: "date-picker",
  DatePickerPanel: "date-picker",
  DateRangePicker: "date-picker",
  DateRangePickerPanel: "date-picker",
  Descriptions: "descriptions",
  Dialog: "dialog",
  DialogCard: "dialog",
  DialogPlugin: "dialog",
  dialog: "dialog",
  Divider: "divider",
  Drawer: "drawer",
  DrawerPlugin: "drawer",
  drawer: "drawer",
  Dropdown: "dropdown",
  Empty: "empty",
  Form: "form",
  Col: "grid",
  Row: "grid",
  Guide: "guide",
  Image: "image",
  ImageViewer: "image-viewer",
  Input: "input",
  InputGroup: "input",
  InputAdornment: "input-adornment",
  InputNumber: "input-number",
  Layout: "layout",
  Link: "link",
  List: "list",
  Loading: "loading",
  LoadingPlugin: "loading",
  loading: "loading",
  Menu: "menu",
  Message: "message",
  MessagePlugin: "message",
  message: "message",
  Notification: "notification",
  NotificationPlugin: "notification",
  notification: "notification",
  Pagination: "pagination",
  PaginationMini: "pagination",
  Popconfirm: "popconfirm",
  Popup: "popup",
  PopupPlugin: "popup",
  Progress: "progress",
  QRCode: "qrcode",
  Radio: "radio",
  RadioGroup: "radio",
  RangeInput: "range-input",
  RangeInputPopup: "range-input",
  Rate: "rate",
  Select: "select",
  SelectInput: "select-input",
  Skeleton: "skeleton",
  Slider: "slider",
  Space: "space",
  Statistic: "statistic",
  Steps: "steps",
  StickyTool: "sticky-tool",
  Swiper: "swiper",
  Switch: "switch",
  BaseTable: "table",
  EnhancedTable: "table",
  PrimaryTable: "table",
  SimpleTable: "table",
  Table: "table",
  Tabs: "tabs",
  CheckTag: "tag",
  CheckTagGroup: "tag",
  Tag: "tag",
  TagInput: "tag-input",
  Textarea: "textarea",
  TimePicker: "time-picker",
  TimePickerPanel: "time-picker",
  TimeRangePicker: "time-picker",
  Timeline: "timeline",
  TimelineItem: "timeline",
  Tooltip: "tooltip",
  TooltipLite: "tooltip",
  Transfer: "transfer",
  Tree: "tree",
  TreeSelect: "tree-select",
  Typography: "typography",
  Upload: "upload",
  Watermark: "watermark",
  ConfigContext: "config-provider",
  ConfigProvider: "config-provider",
  merge: "config-provider",
}

const IMPORT_RE =
  /(?:^|\n)import\s+(type\s+)?\{([^}]+)\}\s+from\s+["']tdesign-react["']\s*;?/g

function iconFileName(exportName: string): string {
  // AddIcon -> add；ChevronLeftIcon -> chevron-left；Setting1Icon -> setting-1
  const base = exportName.replace(/Icon$/, "")
  return base
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
    .replace(/([a-zA-Z])(\d)/g, "$1-$2")
    .toLowerCase()
}

const ICON_IMPORT_RE =
  /(?:^|\n)import\s+(type\s+)?\{([^}]+)\}\s+from\s+["']tdesign-icons-react["']\s*;?/g

function rewriteTdesignImport(code: string): string | null {
  let changed = false
  let next = code.replace(IMPORT_RE, (full, typeKw: string | undefined, body: string) => {
    // `import type { ... }` 整句保留（仅类型，不拉 runtime / style）
    if (typeKw) return full

    const typeNames: string[] = []
    const valueSpecs: string[] = []
    for (const raw of body.split(",")) {
      const s = raw.trim()
      if (!s) continue
      if (/^type\s+/.test(s)) {
        typeNames.push(s.replace(/^type\s+/, "").trim())
        continue
      }
      valueSpecs.push(s)
    }
    if (!valueSpecs.length) return full

    const lines: string[] = []
    if (typeNames.length) {
      lines.push(`import type { ${typeNames.join(", ")} } from "tdesign-react";`)
    }

    const byDir = new Map<string, string[]>()
    for (const spec of valueSpecs) {
      const [imported, alias] = spec.split(/\s+as\s+/).map((part) => part.trim())
      const dir = EXPORT_DIR[imported]
      if (!dir) {
        // 未知导出名：整句不动，避免误伤
        return full
      }
      const list = byDir.get(dir) ?? []
      list.push(alias ? `${imported} as ${alias}` : imported)
      byDir.set(dir, list)
    }
    for (const [dir, names] of byDir) {
      lines.push(`import { ${names.join(", ")} } from "tdesign-react/es/${dir}/index.js";`)
    }
    changed = true
    return `\n${lines.join("\n")}`
  })

  next = next.replace(ICON_IMPORT_RE, (full, typeKw: string | undefined, body: string) => {
    if (typeKw) return full
    const specs = body
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
    if (!specs.length) return full

    const lines: string[] = []
    for (const spec of specs) {
      if (/^type\s+/.test(spec)) {
        lines.push(`import type { ${spec.replace(/^type\s+/, "").trim()} } from "tdesign-icons-react";`)
        continue
      }
      const [imported, alias] = spec.split(/\s+as\s+/).map((part) => part.trim())
      const file = iconFileName(imported)
      const local = alias || imported
      lines.push(`import ${local} from "tdesign-icons-react/esm/components/${file}.js";`)
    }
    changed = true
    return `\n${lines.join("\n")}`
  })

  return changed ? next : null
}

export function tdesignImportPlugin(): Plugin {
  return {
    name: "tdesign-import-rewrite",
    enforce: "pre",
    transform(code, id) {
      if (id.includes("node_modules")) return null
      if (!/\.[cm]?[jt]sx?$/.test(id)) return null
      if (!code.includes("tdesign-react") && !code.includes("tdesign-icons-react")) return null
      const rewritten = rewriteTdesignImport(code)
      if (!rewritten) return null
      return { code: rewritten, map: null }
    },
  }
}
