import fs from "node:fs";
import path from "node:path";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import StickyBreadcrumbWithCss from "../src/StickyBreadcrumb.astro?container";
import TestIcon from "./fixtures/TestIcon.astro";

const src = fs.readFileSync(path.resolve(import.meta.dirname, "../src/StickyBreadcrumb.astro"), "utf8");
const crumbs = [
	{ label: "首页", href: "/" },
	{ label: "分类", href: "/cat" },
	{ label: "当前页", href: "/cat/current" },
];

describe("StickyBreadcrumb mobile hideOnMobile with actions", () => {
	it("keeps hide-mobile-only class when no actions are provided", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(StickyBreadcrumbWithCss, {
			props: { lang: "zh-CN", crumbs, hideOnMobile: true },
		});
		const markup = html.replace(/<style[\s\S]*?<\/style>/g, "");
		expect(markup).toContain("site-sticky-crumbs--hide-mobile");
		expect(markup).not.toContain("site-sticky-crumbs--has-actions");
	});

	it("marks bar as has-actions so mobile hides only breadcrumb nav and keeps sticky actions (timer/submit/back)", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(StickyBreadcrumbWithCss, {
			props: {
				lang: "zh-CN",
				crumbs,
				hideOnMobile: true,
				actions: [{ component: TestIcon }],
				actionsClass: "kyz-sticky-actions",
			},
		});
		const markup = html.replace(/<style[\s\S]*?<\/style>/g, "");
		expect(markup).toContain("site-sticky-crumbs--hide-mobile");
		expect(markup).toContain("site-sticky-crumbs--has-actions");
		expect(markup).toContain("site-sticky-crumbs__actions");
		expect(markup).toContain("kyz-sticky-actions");
		expect(markup).toContain("data-site-sticky-actions");
	});

	it("does not add mobile hide classes when hideOnMobile is false", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(StickyBreadcrumbWithCss, {
			props: { lang: "zh-CN", crumbs, actions: [{ component: TestIcon }] },
		});
		const markup = html.replace(/<style[\s\S]*?<\/style>/g, "");
		expect(markup).not.toContain("site-sticky-crumbs--hide-mobile");
		expect(markup).not.toContain("site-sticky-crumbs--has-actions");
	});

	it("mobile media query hides bar only without actions, and hides only nav when actions exist", () => {
		expect(src).toContain(".site-sticky-crumbs--hide-mobile:not(.site-sticky-crumbs--has-actions)");
		expect(src).toContain(".site-sticky-crumbs--hide-mobile.site-sticky-crumbs--has-actions .site-sticky-crumbs__nav");
		expect(src).not.toMatch(/@media\s*\(max-width:\s*40rem\)\s*\{\s*\.site-sticky-crumbs--hide-mobile\s*\{\s*display:\s*none/);
	});
});
