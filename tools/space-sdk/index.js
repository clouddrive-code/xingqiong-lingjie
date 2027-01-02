// @hatch/space-sdk 根入口的本地 shim：仅供 server 类型/构建引用，
// 静态发布不运行服务端。defineAction 原样返回定义，z 转发 zod。
export { z } from "zod";

export function defineAction(def) {
  return def;
}
