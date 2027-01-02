import type { z as Zod } from "zod";

export declare const z: typeof Zod;

export interface ActionContext {
  db<T = unknown>(): any;
  [key: string]: any;
}

export interface ActionDefinition<Req extends Zod.ZodTypeAny, Res extends Zod.ZodTypeAny> {
  description?: string;
  request: Req;
  response: Res;
  handler: (ctx: ActionContext, args: Zod.infer<Req>) => Promise<Zod.infer<Res>>;
}

export declare function defineAction<Req extends Zod.ZodTypeAny, Res extends Zod.ZodTypeAny>(
  def: ActionDefinition<Req, Res>,
): ActionDefinition<Req, Res>;

export type ActionsModule = Record<string, ActionDefinition<any, any>>;
