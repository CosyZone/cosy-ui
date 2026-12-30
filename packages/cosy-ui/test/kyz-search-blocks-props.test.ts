import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import SearchDialogWithCss from "../src/SearchDialog.astro?container";
import CtaBannerWithCss from "../src/CtaBanner.astro?container";
import DropdownWithCss from "../src/Dropdown.astro?container";
import ReferenceAnswerWithCss from "../src/ReferenceAnswer.astro?container";
import ReflectiveQuestionWithCss from "../src/ReflectiveQuestion.astro?container";
import BlockQuoteWithCss from "../src/BlockQuote.astro?container";
import HeadingWithIconWithCss from "../src/HeadingWithIcon.astro?container";
import HeadingWithIconH2WithCss from "../src/HeadingWithIconH2.astro?container";

const searchLabels = {
	title: "搜索",
	placeholder: "搜索内容",
	empty: "输入关键词",
	noResults: "无结果",
	results: "共 {count} 条",
	close: "关闭",
	unavailable: "不可用",
	hint: "ESC 关闭",
	resultsLabel: "搜索结果",
};

describe("kyz search, block, and shell component customization hooks", () => {
	it("SearchDialog forwards style/class to root dialog and exposes --cosy-search-* hooks", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(SearchDialogWithCss, {
			props: {
				labels: searchLabels,
				indexUrl: "/search.json",
				class: "kyz-search",
				style: "--cosy-search-bg: #fff; --cosy-search-radius: 0.5rem",
			},
		});
		expect(html).toContain('class="search-dialog kyz-search"');
		expect(html).toContain("--cosy-search-bg: #fff");
		expect(html).toContain("var(--cosy-search-bg");
		expect(html).toContain("var(--cosy-search-field-bg");
		expect(html).toContain("var(--cosy-search-item-active-bg");
		expect(html).toContain("var(--cosy-search-backdrop-bg");
	});

	it("CtaBanner applies inline style with --cosy-cta-* tokens onto root section", async () => {
		const container = await AstroContainer.create();
		const style =
			"--cosy-cta-blue: #123456; --cosy-cta-banner-bg: linear-gradient(135deg, #fff 0%, #eee 100%)";
		const html = await container.renderComponent(CtaBannerWithCss, {
			props: {
				headingId: "cta-h",
				kicker: "k",
				description: "d",
				primary: { label: "go", href: "/go" },
				illustrationSrc: "/a.webp",
				illustrationAlt: "alt",
				style,
			},
		});
		expect(html).toMatch(/<section[^>]*class="cosy-cta"[^>]*>/);
		expect(html).toContain(`style="${style}"`);
		// Dark theme overrides must not use !important so inline root vars win.
		const darkRules = html.match(/html\.dark \.cosy-cta[^{]*\{[^}]*\}/g) ?? [];
		expect(darkRules.length).toBeGreaterThan(0);
		for (const rule of darkRules) expect(rule).not.toContain("!important");
	});

	it("Dropdown forwards style and menuStyle and exposes --cosy-dropdown-menu-* tokens", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(DropdownWithCss, {
			props: {
				id: "user-menu",
				style: "--cosy-dropdown-menu-border-color: gold",
				menuStyle: "border-radius: 0.5rem",
			},
			slots: { trigger: "<button type='button'>t</button>", default: "<a>item</a>" },
		});
		expect(html).toContain('style="--cosy-dropdown-menu-border-color: gold"');
		expect(html).toContain('style="border-radius: 0.5rem"');
		const dropdownCss = readFileSync(
			new URL("../dropdown.css", import.meta.url),
			"utf8",
		);
		expect(dropdownCss).toContain("min-width: var(--cosy-dropdown-menu-min-width, 11rem)");
		expect(dropdownCss).toContain("var(--cosy-dropdown-menu-border-color");
	});

	it("ReferenceAnswer and ReflectiveQuestion forward style and use block/collapse tokens", async () => {
		const container = await AstroContainer.create();
		const answerStyle =
			"--cosy-collapse-title-color: var(--kpp-blue); --cosy-collapse-indicator-display: block";
		const answerHtml = await container.renderComponent(ReferenceAnswerWithCss, {
			props: { title: "参考答案", style: answerStyle },
		});
		expect(answerHtml).toContain(`style="${answerStyle}"`);
		expect(answerHtml).toContain("cosy-reference-answer");
		expect(answerHtml).not.toContain("kpp-answer-chevron");
		expect(answerHtml).toContain("var(--cosy-block-tag-hover-transform, scale(1.05))");

		const chevronHtml = await container.renderComponent(ReferenceAnswerWithCss, {
			props: { title: "参考答案", showChevron: true },
		});
		expect(chevronHtml).toContain("kpp-answer-chevron");

		const qHtml = await container.renderComponent(ReflectiveQuestionWithCss, {
			props: { question: "想一想？", style: answerStyle, class: "kyz-rq" },
		});
		expect(qHtml).toContain(`style="${answerStyle}"`);
		expect(qHtml).toContain("kyz-rq");

		const blocksCss = readFileSync(
			new URL("../internal/styles/cosy-blocks.css", import.meta.url),
			"utf8",
		);
		for (const token of [
			"--cosy-collapse-title-padding",
			"--cosy-collapse-title-color",
			"--cosy-collapse-content-padding-x",
			"--cosy-collapse-content-bg",
			"--cosy-block-tags-gap",
			"--cosy-block-tag-border",
			"--cosy-block-hover-border-color",
			"--cosy-collapse-indicator-display",
			"--cosy-collapse-title-hover-bg",
		]) {
			expect(blocksCss).toContain(`var(${token},`);
		}
		// Opt-in indicator must be hidden by default so existing consumers never regress.
		expect(blocksCss).toContain("display: var(--cosy-collapse-indicator-display, none)");
	});

	it("BlockQuote forwards style and exposes blockquote tokens", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(BlockQuoteWithCss, {
			props: { style: "--cosy-blockquote-bg: var(--kpp-blue-soft)", slots: undefined },
			slots: { default: "<p>引用</p>" },
		});
		expect(html).toContain('style="--cosy-blockquote-bg: var(--kpp-blue-soft)"');
		expect(html).toContain("var(--cosy-blockquote-bg,");
		expect(html).toContain("var(--cosy-blockquote-border-left-width, 4px)");
		expect(html).toContain("var(--cosy-blockquote-p-gap, 0.5em)");
	});

	it("HeadingWithIcon and HeadingWithIconH2 forward style and expose icon tokens", async () => {
		const container = await AstroContainer.create();
		const iconStyle = "--cosy-heading-icon-size: 2rem; --cosy-heading-icon-svg-size: 1.1rem";
		const html = await container.renderComponent(HeadingWithIconWithCss, {
			props: { style: iconStyle },
			slots: { default: "标题" },
		});
		expect(html).toContain(`style="${iconStyle}"`);
		expect(html).toContain("var(--cosy-heading-icon-size, 1.75rem)");
		expect(html).toContain("var(--cosy-heading-icon-svg-size, 1.25rem)");
		expect(html).toContain("var(--cosy-heading-icon-hover-bg,");

		const h2Html = await container.renderComponent(HeadingWithIconH2WithCss, {
			props: { style: iconStyle, id: "sec-1" },
			slots: { default: "章节" },
		});
		expect(h2Html).toContain(`style="${iconStyle}"`);
		expect(h2Html).toContain('id="sec-1"');
	});
});
