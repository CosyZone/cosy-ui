import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import BreadcrumbBarWithCss from "../src/BreadcrumbBar.astro?container";
import FooterBottomWithCss from "../src/FooterBottom.astro?container";
import StickyBreadcrumbWithCss from "../src/StickyBreadcrumb.astro?container";

const crumbs = [
	{ label: "首页", href: "/" },
	{ label: "分类", href: "/cat" },
	{ label: "当前页", href: "/cat/current" },
];

const footerProps = {
	year: 2026,
	companyName: "测试公司",
	copyright: "版权所有",
	languageHref: "/en",
	languageLabel: "English",
	icp: "京ICP备00000000号",
	icpLink: { href: "https://beian.miit.gov.cn" },
	mpsText: "京公网安备00000000000000号",
	mpsLink: { href: "https://beian.mps.gov.cn" },
	mpsIconSrc: "/mps.png",
	mpsIconAlt: "公安备案",
};

describe("StickyBreadcrumb, BreadcrumbBar and FooterBottom customization contracts", () => {
	it("StickyBreadcrumb renders original classes by default and supports surface/class/style tokens", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(StickyBreadcrumbWithCss, {
			props: { lang: "zh-CN", crumbs },
		});
		expect(html).toContain('class="site-sticky-crumbs');
		expect(html).toContain("site-sticky-crumbs--glass");
		expect(html).toContain("site-sticky-crumbs__inner");
		expect(html).toContain("site-sticky-crumbs__nav");
		expect(html).toContain("site-sticky-crumbs__link");
		expect(html).toContain("site-sticky-crumbs__current");
		expect(html).not.toContain("custom-crumb-bar");

		const custom = await container.renderComponent(StickyBreadcrumbWithCss, {
			props: {
				lang: "zh-CN",
				crumbs,
				surface: "solid",
				density: "compact",
				hideOnMobile: true,
				class: "custom-crumb-bar",
				actionsClass: "kyz-sticky-actions",
				style: "--cosy-sticky-bg: rgba(10, 20, 30, 0.9); --cosy-sticky-max-width: 72rem;",
			},
		});
		const markup = custom.replace(/<style[\s\S]*?<\/style>/g, "");
		expect(markup).toContain("site-sticky-crumbs--solid");
		expect(markup).toContain("site-sticky-crumbs--compact");
		expect(markup).toContain("site-sticky-crumbs--hide-mobile");
		expect(markup).toContain("custom-crumb-bar");
		expect(markup).toContain("--cosy-sticky-bg: rgba(10, 20, 30, 0.9)");
		expect(markup).toContain("--cosy-sticky-max-width: 72rem");

		const transparent = await container.renderComponent(StickyBreadcrumbWithCss, {
			props: { lang: "zh-CN", crumbs, surface: "transparent" },
		});
		expect(transparent).toContain("site-sticky-crumbs--transparent");

		expect(html).toContain("var(--cosy-sticky-bg");
		expect(html).toContain("var(--cosy-sticky-bg-dark");
		expect(html).toContain("var(--cosy-sticky-border-color-dark");
		expect(html).toContain("var(--cosy-sticky-max-width");
		expect(html).toContain("var(--cosy-sticky-link-hover-color");
		expect(html).toContain("var(--cosy-sticky-menu-bg");
		expect(html).toContain("var(--cosy-sticky-menu-link-hover-bg");
		expect(html).toContain(".site-sticky-crumbs--hide-mobile");
	});

	it("StickyBreadcrumb renders actionsClass on actions container when actions exist", async () => {
		const container = await AstroContainer.create();
		const ActionStub = (await import("../src/Text.astro?container")).default;
		const html = await container.renderComponent(StickyBreadcrumbWithCss, {
			props: {
				lang: "zh-CN",
				crumbs: crumbs.slice(0, 1),
				actions: [{ component: ActionStub }],
				actionsClass: "my-actions-cls",
			},
		});
		expect(html).toContain("my-actions-cls");
		expect(html).toContain("site-sticky-crumbs__actions");
	});

	it("BreadcrumbBar renders original markup and supports surface/size/class/style", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(BreadcrumbBarWithCss, {
			props: { lang: "zh-CN", crumbs },
		});
		expect(html).toContain("site-breadcrumb");
		expect(html).toContain("site-breadcrumb--default");
		expect(html).toContain("site-breadcrumb__container");
		expect(html).toContain("site-breadcrumb__list");
		expect(html).toContain("site-breadcrumb__back");

		const custom = await container.renderComponent(BreadcrumbBarWithCss, {
			props: {
				lang: "zh-CN",
				crumbs,
				surface: "glass",
				size: "sm",
				class: "my-breadcrumb",
				style: "--cosy-breadcrumb-container-max: 70rem; --cosy-breadcrumb-bg: #fff;",
			},
		});
		const markup = custom.replace(/<style[\s\S]*?<\/style>/g, "");
		expect(markup).toContain("site-breadcrumb--glass");
		expect(markup).toContain("site-breadcrumb--sm");
		expect(markup).toContain("my-breadcrumb");
		expect(markup).toContain("--cosy-breadcrumb-container-max: 70rem");
		expect(markup).toContain("--cosy-breadcrumb-bg: #fff");

		for (const surface of ["solid", "transparent"] as const) {
			const out = await container.renderComponent(BreadcrumbBarWithCss, {
				props: { lang: "zh-CN", crumbs, surface },
			});
			expect(out).toContain(`site-breadcrumb--${surface}`);
		}

		expect(html).toContain("var(--cosy-breadcrumb-bg");
		expect(html).toContain("var(--cosy-breadcrumb-container-max");
		expect(html).toContain("var(--cosy-breadcrumb-container-padding-inline");
		expect(html).toContain("var(--cosy-breadcrumb-link-color");
		expect(html).toContain("var(--cosy-breadcrumb-link-hover-color");
		expect(html).toContain("var(--cosy-breadcrumb-menu-bg");
	});

	it("FooterBottom renders original markup and supports layout/align/class/style tokens", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(FooterBottomWithCss, {
			props: footerProps,
		});
		expect(html).toContain("site-footer__bottom");
		expect(html).toContain("site-footer__copyright");
		expect(html).toContain("site-footer__legal");
		expect(html).toContain("site-footer__language");
		expect(html).toContain("site-footer__mps-link");
		expect(html.replace(/<style[\s\S]*?<\/style>/g, "")).not.toContain("site-footer__bottom--row");

		const custom = await container.renderComponent(FooterBottomWithCss, {
			props: {
				...footerProps,
				layout: "row",
				align: "start",
				legalLayout: "column",
				class: "my-footer-bottom",
				style: "--cosy-footer-padding-top: 2rem; --cosy-footer-lang-bg: #eee; --cosy-footer-color: #555;",
			},
		});
		const markup = custom.replace(/<style[\s\S]*?<\/style>/g, "");
		expect(markup).toContain("site-footer__bottom--row");
		expect(markup).toContain("site-footer__bottom--align-start");
		expect(markup).toContain("site-footer__bottom--legal-column");
		expect(markup).toContain("my-footer-bottom");
		expect(markup).toContain("--cosy-footer-lang-bg: #eee");
		expect(markup).toContain("--cosy-footer-color: #555");

		expect(html).toContain("var(--cosy-footer-direction");
		expect(html).toContain("var(--cosy-footer-align");
		expect(html).toContain("var(--cosy-footer-lang-bg");
		expect(html).toContain("var(--cosy-footer-link-hover-color");
		expect(html).toContain("var(--cosy-footer-color");
	});
});
