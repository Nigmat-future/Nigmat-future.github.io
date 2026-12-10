import type { Localized } from "./profile";

/** Copy for the Lab section. Every plate is a conceptual model with simulated data. */
export const labMeta = {
  nav: { en: "Lab", zh: "实验台" } as Localized,
  title: { en: "Lab", zh: "实验台" } as Localized,
  lead: {
    en: "Small simulations to play with. Each is a conceptual model built for this page, not a research result.",
    zh: "几个可以上手玩的小模拟。每一个都是为这个页面搭的概念模型，不是研究结果。",
  } as Localized,
  loading: { en: "Preparing the bench", zh: "正在准备实验台" } as Localized,
  failed: {
    en: "This plate could not start in your browser.",
    zh: "这个图版没能在你的浏览器里启动。",
  } as Localized,
};
