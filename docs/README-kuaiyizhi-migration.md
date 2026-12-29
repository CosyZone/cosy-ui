# 从 kuaiyizhi `ui-astro` 迁移到 cosy-ui（2.x）

> 记录 2026-12-29 的迁移：把 kuaiyizhi 的 `packages/ui-astro` 里 100 个组件逐一迁进
> `packages/cosy-ui/src`，使 kuaiyizhi 后续可以直接切到 `@coffic/cosy-ui` 并删掉 ui-astro。

## 结果

- kuaiyizhi `ui-astro` 的 **100 个具名导出全部在 cosy-ui 中具备**（cosy-ui 现导出 182 个组件）
- 配套模块也一并迁入：
  - `internal/utils/siteText.ts` — zh/en 文案表（`site.*` 键 + `{占位符}` 插值）
  - `internal/utils/isPathMatch.ts`、`internal/common/{breadcrumb,navigation,sidebar,hero}.ts` 类型
  - `internal/assets/icons-data/*` 补了一批图标（stroke 来自 lucide，fill 来自 remixicon）
- 未迁移（cosy-ui 已有自己的实现，保持原样）：`Button`、`Card`、`Flex`、`Grid`、`Text`、
  `Heading`、`Badge`、`Link`、`Container`、`Prose`、`Skeleton`、`TableOfContents`、
  `MathFormula`、`PlaceHolder`、`EmptyState`、`Error404` 等基础组件

## 迁移时的统一处理

| 项 | 处理 |
| --- | --- |
| 类名 / CSS 变量 / data 属性 | `kui-*` → `cosy-*` |
| 样式块 | `<style>` → `<style is:global>`，`：global(...)` 去掉外层 |
| ui-astro 的 `labels.ts` | 改为 `import { siteText } from "../internal/utils/siteText.ts"` |
| `@lucide/astro` 图标 | 换 `AstroIcon name="…"`（缺的图标从 lucide / remixicon 转成 `icons-data` 条目） |
| `Card`（ui-astro 的通用容器） | 换 `Container`（`width="full" centered={false}` + `background/border/rounded/padding/shadow` 映射）或普通 `div` + 自带样式 |
| `Text tone="…"` | 改 `color`；`Heading size="…"` 去掉（cosy 按 level 定大小） |
| `Button` 的 `tone` / `iconGap` / `circle` | cosy `Button` 没有这些 → 去掉或改普通 `<button>` |
| `--kui-space-*` / `--kui-duration-*` / `--kui-tracking-*` | 内联为字面量（cosy 没有这些 token；`--kui-weight-*`→`--cosy-font-weight-*`，`--kui-leading-*`→`--cosy-leading-*`） |
| ui-astro `styles/content-styles.css` | 按组件段落拆出、内联进对应组件的 `<style is:global>` |
| ui-astro `styles/site-shell.css` | 按组件抽 `.site-breadcrumb*` / `.site-sticky-crumbs*` / `.search-dialog*` / `.site-footer*` 等段落入对应组件 |

## 未做（后续再做）

- 视觉逐页回归：有些组件的间距/字号是按 cosy 的 token 近似映射的（如 `padding="compact"`→`"md"`、
  `shadow="soft"`→`"sm"`），kuaiyizhi 真正切过来时需要页面级验收
- `ui-astro` 里的示例插图 / `assets`（logo 等站点资源）没有迁移，改由调用方 props 传入
- `ui-astro` 的 `labels.ts` 里还有少量只被已删组件用到的键（未清理）
