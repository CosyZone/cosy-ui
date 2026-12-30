import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import TabsWithCss from "../src/Tabs.astro?container";
import TabItemWithCss from "../src/TabItem.astro?container";
import DropdownItemWithCss from "../src/DropdownItem.astro?container";

describe("Tabs and Dropdown components", () => {
	it("Tabs renders SSR items with variant/size classes, badges, disabled and tokens", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(TabsWithCss, {
			props: {
				items: [
					{ value: "one", label: "第一项", badge: 3 },
					{ value: "two", label: "第二项", disabled: true },
				],
				value: "one",
				variant: "pill",
				size: "sm",
				class: "kyz-tabs",
				"aria-label": "切换标签",
			},
			slots: { default: "<p>panel</p>" },
		});
		expect(html).toContain("cosy-tabs-container");
		expect(html).toContain("cosy-tabs-container--pill");
		expect(html).toContain("cosy-tabs-container--sm");
		expect(html).toContain("kyz-tabs");
		expect(html).toContain('data-tab-value="one"');
		expect(html).toContain('data-tab-label="第一项"');
		expect(html).toContain("cosy-tab__badge");
		expect(html).toContain("cosy-tab--active");
		expect(html).toContain('aria-label="切换标签"');
		expect(html).toContain("disabled");

		const css = readFileSync(new URL("../tabs.css", import.meta.url), "utf8");
		for (const token of [
			"--cosy-tabs-gap",
			"--cosy-tabs-list-gap",
			"--cosy-tab-padding",
			"--cosy-tab-active-color",
			"--cosy-tab-active-border-color",
			"--cosy-tab-hover-color",
			"--cosy-tab-badge-bg",
		]) {
			expect(css).toContain(token);
		}
		expect(css).toContain(".cosy-tabs-container--pill");
		expect(css).toContain(".cosy-tabs-container--boxed");
		expect(css).toContain(".cosy-tabs-container--segment");
		expect(css).toContain(".cosy-tab-panel--hidden");
	});

	it("TabItem renders panel metadata and forwards class/attrs", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(TabItemWithCss, {
			props: {
				label: "阶段一",
				value: "stage-1",
				class: "kyz-panel",
				"data-extra": "yes",
			},
			slots: { default: "<p>content</p>" },
		});
		expect(html).toContain("cosy-tab-panel cosy-tab-panel--hidden kyz-panel");
		expect(html).toContain('data-tab-content');
		expect(html).toContain('data-tab-label="阶段一"');
		expect(html).toContain('data-tab-value="stage-1"');
		expect(html).toContain('data-extra="yes"');
		expect(html).toContain('aria-hidden="true"');
		expect(html).toContain("hidden");
	});

	it("DropdownItem renders selected/disabled states and tokenized CSS", async () => {
		const container = await AstroContainer.create();
		const selected = await container.renderComponent(DropdownItemWithCss, {
			props: { href: "/dashboard", selected: true },
			slots: { default: "控制台" },
		});
		expect(selected).toContain("cosy-dropdown-item--selected");
		expect(selected).toContain('aria-current="true"');
		expect(selected).toContain('tabindex="-1"');

		const disabled = await container.renderComponent(DropdownItemWithCss, {
			props: { href: "/orders", disabled: true },
			slots: { default: "订单" },
		});
		expect(disabled).toContain('aria-disabled="true"');
		expect(disabled).not.toContain('href="/orders"');

		const css = readFileSync(new URL("../dropdown.css", import.meta.url), "utf8");
		for (const token of [
			"--cosy-dropdown-z-index",
			"--cosy-dropdown-menu-offset",
			"--cosy-dropdown-menu-radius",
			"--cosy-dropdown-item-hover-bg",
			"--cosy-dropdown-item-selected-bg",
			"--cosy-dropdown-item-selected-color",
		]) {
			expect(css).toContain(token);
		}
		expect(css).toContain(".cosy-dropdown-item--selected");
	});
});
