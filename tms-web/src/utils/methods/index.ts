import { useDispatch } from "react-redux";
import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import dayjs from "dayjs";
import { MessagePlugin } from "tdesign-react";
import type { AppDispatch } from "@/interface";

/**
 * 类型安全的 Redux dispatch Hook。
 *
 * @returns 应用 store 的 dispatch 函数
 */
export const useAppDispatch: () => AppDispatch = useDispatch;

/**
 * 全局轻提示，默认主题为 error。
 *
 * @param msg 提示文案
 * @param type 消息类型
 * @returns 空文案时返回空串且不展示；有文案时弹出提示（无返回值）
 */
export const showMessage = (
  msg: string,
  type: "success" | "error" | "warning" | "info" = "error",
) => {
  const text = msg || "";
  if (!text) return text;
  if (type === "success") MessagePlugin.success(text);
  else if (type === "warning") MessagePlugin.warning(text);
  else if (type === "info") MessagePlugin.info(text);
  else MessagePlugin.error(text);
};

/**
 * 过滤 null、空字符串后的查询参数对象。
 *
 * @param data 原始键值对
 * @returns 仅保留有效值的参数对象
 */
export function getParams(data = {}) {
  const params: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(data)) {
    if (key !== undefined && val != null && val !== "") {
      params[key] = val;
    }
  }
  return params;
}

/**
 * 合并 className（基于 clsx）。
 *
 * @param inputs class 片段
 * @returns 合并后的 class 字符串
 */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/**
 * 由生日字符串计算周岁。
 *
 * @param birthday 生日日期字符串
 * @returns 周岁年龄
 */
export const getBirthdayToAge = (birthday: string) => {
  const birthdayDate = birthday ?? 0;
  return dayjs().diff(birthdayDate, "year");
};

/**
 * 从输入事件取值并去除全部空白字符。
 *
 * @param event 带 target.value 的输入事件
 * @returns 去空格后的字符串
 */
export function getValueFromTrim(event: { target: { value: string } }) {
  return event.target.value.replace(/\s/g, "");
}

/**
 * 把表格/树选中的 keys 规范为 string[]（空值记为 ""）。
 *
 * @param keys 选中值，可能为非数组
 * @returns 字符串 key 列表
 */
export function asStringKeys(keys: unknown): string[] {
  return (Array.isArray(keys) ? keys : []).map((v) => (v == null ? "" : String(v)));
}

/**
 * 未知值转展示/表单用字符串；null/undefined 为空串。
 *
 * @param value 任意取值
 * @returns 字符串
 */
export function asText(value: unknown, fallback = ""): string {
  if (value == null) return fallback;
  return typeof value === "string" ? value : String(value);
}

export type PickFormValuesOptions<T extends object> = {
  /** 表单字段 <- 详情字段；仅换名，不改值 */
  alias?: Partial<Record<keyof T & string, string>>;
  /** 不参与回填的字段（如 password） */
  skip?: Array<keyof T & string>;
};

/**
 * 按表单初始结构从详情取值，供 setFieldsValue 使用。
 * 只保留 initial 已有 key；null / undefined / "" 不覆盖初始值；保留 0 / false。
 * 不做类型转换。
 *
 * @param initial 表单初始值（同时作为字段白名单）
 * @param source 详情数据
 * @param options 别名、跳过字段
 * @returns 可直接 setFieldsValue 的新对象
 */
export function pickFormValues<T extends object>(
  initial: T,
  source?: object | null,
  options?: PickFormValuesOptions<T>,
): T {
  const src = (source || {}) as Record<string, unknown>;
  const alias = (options?.alias || {}) as Partial<Record<string, string>>;
  const skip = new Set((options?.skip || []) as string[]);
  const next = { ...initial } as Record<string, unknown>;

  for (const key of Object.keys(initial)) {
    if (skip.has(key)) continue;
    const fromKey = alias[key] || key;
    const value = src[fromKey];
    if (value != null && value !== "") {
      next[key] = value;
    }
  }

  return next as T;
}

/**
 * @deprecated 拼写错误别名，请使用 getValueFromTrim。
 *
 * @param event 带 target.value 的输入事件
 * @returns 去空格后的字符串
 */
export const getValueFromTtim = getValueFromTrim;