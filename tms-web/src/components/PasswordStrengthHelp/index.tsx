import { Form } from "tdesign-react"
import PasswordStrength from "@/components/PasswordStrength"

type FormInstance = ReturnType<typeof Form.useForm>[0]

/**
 * 作为 FormItem.help 使用：只在本组件内 watch 密码，避免整份表单配置随输入重建。
 */
export default function PasswordStrengthHelp({
  form,
  name = "password",
}: {
  form: FormInstance
  name?: string
}) {
  const password = (Form.useWatch(name, form) as string) || ""
  if (!password) return null
  return <PasswordStrength password={password} />
}
