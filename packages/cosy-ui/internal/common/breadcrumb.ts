/**
 * 面包屑数据契约：最近一级在末尾，`siblings` 表示该级可切换的兄弟页面。
 */
export interface BreadcrumbCrumb {
  label: string;
  href?: string;
  siblings?: readonly { label: string; href?: string }[];
}
