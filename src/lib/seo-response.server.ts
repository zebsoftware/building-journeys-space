import { AsyncLocalStorage } from "node:async_hooks";
import { type DocumentSeo } from "./seo-policy";

// Only full-page SSR requests receive a document policy; API/server-function responses are unchanged.
export const documentSeo = new AsyncLocalStorage<DocumentSeo>();

export function recordDocumentSeo(path: string, policy: Omit<DocumentSeo, "path">) {
  const state = documentSeo.getStore();
  if (state?.path === path) Object.assign(state, policy);
}
