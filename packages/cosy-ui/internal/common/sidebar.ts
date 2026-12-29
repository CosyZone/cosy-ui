/**
 * 侧边栏数据契约：页面级侧边栏导航的数据模型。
 *
 * 侧边栏数据由页面/布局（plugin-layout 等）按页构造并传入，渲染组件
 * （plugin-sidebar）按模型输出；本文件只定义类型，无运行时提供方。
 *
 * 归属说明：此前这份契约占据一个独立的 `provider-sidebar` 包位，但它既不
 * 提供运行时能力、也没有 `defineProviderToken`——9 处消费全部是 `import type`。
 * 一个叫 provider 却不是 provider 的包会让 `package.json` 凭空多出一行依赖声明，
 * 边界检查器也会误读为「provider 之间存在能力依赖」。故并入本包：
 * 它描述的正是与业务无关的通用 UI 数据形状，与包职责一致。
 */

export interface ISidebarItem {
	text: string;
	href: string;
	badge?: string | number;
	items?: readonly ISidebarItem[];
}

export interface ISidebarProps {
	sidebarItems: ISidebarItem[];
}
