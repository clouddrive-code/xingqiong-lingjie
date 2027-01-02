import type { QueryClient } from "@tanstack/react-query";
import type { z } from "zod";

export declare const spaceQueryClient: QueryClient;

type ActionDef = { request: z.ZodTypeAny; response: z.ZodTypeAny };
type ActionsShape = Record<string, ActionDef>;

export type ApiRequest<A extends ActionsShape, K extends keyof A> = z.infer<A[K]["request"]>;
export type ApiResponse<A extends ActionsShape, K extends keyof A> = z.infer<A[K]["response"]>;

export declare function createActionClient<A extends ActionsShape>(): {
  [K in keyof A]: (args: ApiRequest<A, K>) => Promise<ApiResponse<A, K>>;
};

export declare function bytesToBase64(bytes: Uint8Array | ArrayBuffer): string;
