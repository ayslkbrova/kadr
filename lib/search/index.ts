import { PHOTOGRAPHERS } from "@/lib/data/photographers";
import { PORTFOLIO } from "@/lib/data/portfolio";
import { createDemoProvider } from "./demo-provider";
import type { SearchProvider } from "./provider";

/** Single place to choose the active engine. */
export const searchProvider: SearchProvider = createDemoProvider({
  photographers: PHOTOGRAPHERS,
  images: PORTFOLIO,
});

export { readText } from "./demo-provider";
export type { SearchProvider } from "./provider";
