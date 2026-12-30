import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import ApplePad from "../src/ApplePad.astro";
import AlertWithCss from "../src/Alert.astro?container";
import { renderMathInText } from "../internal/utils/math-text.ts";
import Badge from "../src/Badge.astro";
import Button from "../src/Button.astro";
import Card from "../src/Card.astro";
import Grid from "../src/Grid.astro";
import IconIllustration from "../src/IconIllustration.astro";
import MediaCard from "../src/MediaCard.astro";
import TestIcon from "./fixtures/TestIcon.astro";
import Container from "../src/Container.astro";
import DeckCard from "../src/DeckCard.astro";
import AstroIcon from "../src/AstroIcon.astro";
import Heading from "../src/Heading.astro";
import HeroSection from "../src/HeroSection.astro";
import MathFormula from "../src/MathFormula.astro";
import TableOfContentsWithCss from "../src/TableOfContents.astro?container";
import Text from "../src/Text.astro";

describe("cosy-ui server rendering", () => {
	it("renders ApplePad with its frame and slot content", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderToString(ApplePad, {
			props: { height: "2xl" },
			slots: { default: "Pad content" },
		});
		expect(html).toContain("cosy-apple-pad");
		expect(html).toContain("height: 800px");
		expect(html).toContain("Pad content");
	});

	it("renders Button with its BEM root class", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderToString(Button, {
			props: { variant: "primary" },
			slots: { default: "Click me" },
		});
		expect(html).toContain("cosy-btn");
		expect(html).toContain("cosy-btn--primary");
		expect(html).toContain("Click me");
	});

	it("renders Badge content", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderToString(Badge, {
			slots: { default: "New" },
		});
		expect(html).toContain("New");
	});

	it("renders Container with slot content", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderToString(Container, {
			slots: { default: "Body" },
		});
		expect(html).toContain("cosy-container");
		expect(html).toContain("Body");
	});

	it("renders Heading with requested level", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderToString(Heading, {
			props: { level: 2 },
			slots: { default: "Title" },
		});
		expect(html).toContain("<h2");
		expect(html).toContain("Title");
	});

	it("renders Text and Card", async () => {
		const container = await AstroContainer.create();
		const text = await container.renderToString(Text, {
			slots: { default: "Hello" },
		});
		expect(text).toContain("Hello");

		const card = await container.renderToString(Card, {
			slots: { default: "Card body" },
		});
		expect(card).toContain("Card body");
	});

	it("keeps MathFormula base and variant classes", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderToString(MathFormula, {
			props: { title: "勾股定理", variant: "default" },
			slots: { default: "a² + b² = c²" },
		});
		expect(html).toContain("formula-container");
		expect(html).toContain(
			"cosy:my-6 cosy:p-4 cosy:rounded-lg cosy:relative cosy:transition-all cosy:duration-300",
		);
		expect(html).toContain(
			"cosy:bg-base-200/80 cosy:border-l-2 cosy:border-accent cosy:rounded-r-lg cosy:shadow cosy:hover:shadow-lg",
		);
	});

	it("renders self-contained TableOfContents aside without Tailwind utilities", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(TableOfContentsWithCss, {
			props: { fixed: false },
		});
		expect(html).toContain('class="site-toc-aside"');
		expect(html).toContain('class="toc-container toc-scroll-container site-toc-card"');
		expect(html).toContain('data-fixed="false"');
		expect(html).toContain(".site-toc-aside");
	});
	it("renders DeckCard with badge and accent", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderToString(DeckCard, {
			props: {
				href: "/zh-cn/slides/pinyin-bpmf/",
				title: "拼音 b p m f",
				badge: "一年级-1",
				accent: "#33689e",
			},
		});
		expect(html).toContain("cosy-deck-card");
		expect(html).toContain("拼音 b p m f");
		expect(html).toContain("--cosy-deck-accent: #33689e");
	});
	it("renders newly added stroke icons through AstroIcon", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderToString(AstroIcon, { props: { name: "quote" } });
		expect(html).toContain("<svg");
		expect(html).toContain('stroke="currentColor"');
	});

	it("renders MediaCard icon variant with icon, title and description instead of layout Grid", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderToString(MediaCard, {
			props: {
				href: "/zh-cn/courses/continuity/",
				title: "高等数学之连续",
				description: "连续性知识点",
				icon: TestIcon,
			},
		});
		expect(html).toContain("cosy-media-card-icon");
		expect(html).toContain("高等数学之连续");
		expect(html).toContain("连续性知识点");
		expect(html).toContain("<svg");
		expect(html).not.toContain('icon="function');
		expect(html).not.toContain('class="cosy-grid');
	});

	it("renders MediaCard plain variant when neither icon nor cover is given", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderToString(MediaCard, {
			props: { title: "纯文字卡片", description: "描述文本" },
		});
		expect(html).toContain("纯文字卡片");
		expect(html).toContain("描述文本");
	});

	it("Grid merges caller style with background variable instead of dropping it", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderToString(Grid, {
			props: {
				gap: "md",
				background: "primary/10",
				style: "grid-template-columns: repeat(2, minmax(0, 1fr));",
			},
			slots: { default: "<div>cell</div>" },
		});
		expect(html).toContain("--cosy-grid-bg:");
		expect(html).toContain("grid-template-columns: repeat(2, minmax(0, 1fr));");
		expect(html).toContain("cell");
	});

	it("IconIllustration ships its own sizing and color styles", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderToString(IconIllustration, {
			props: { tone: "indigo", size: "xl" },
			slots: { default: "<svg viewBox='0 0 24 24'></svg>" },
		});
		expect(html).toContain("cosy-icon-illustration--xl");
		expect(html).toContain("--cosy-icon-illustration-color:");
	});

	it("HeroSection split and centered constrain inner container to supported width", async () => {
		const container = await AstroContainer.create();
		for (const props of [{ heading: "站在巨人肩膀上" }, { heading: "开放平台", layout: "centered" }]) {
			const html = await container.renderToString(HeroSection, { props });
			expect(html).toContain("cosy-hero-container");
			expect(html).toContain("cosy-container--width-2xl");
			expect(html).not.toContain("cosy-container--width-7xl");
			expect(html).toContain("cosy-container--pt-lg");
			expect(html).toContain("cosy-container--pb-md");
		}
	});

	it("Alert corner reuses soft surface, renders KaTeX title and keeps body in document flow", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(AlertWithCss, {
			props: { type: "info", variant: "corner", title: "$\\mathbb{R}$（双线体 R）" },
			slots: {
				default: "<p>这是<strong>实数集</strong>说明</p><p>第二段</p>",
			},
		});
		const markup = html.replace(/<style[\s\S]*?<\/style>/g, "");

		expect(markup).toContain("cosy-alert--info");
		expect(markup).toContain("cosy-alert--soft");
		expect(markup).toContain("cosy-alert--corner");
		expect(markup).toContain("cosy-prose-exclude");
		expect(markup).toContain("cosy-alert--my-md");
		expect(markup).not.toContain("cosy-alert--solid");
		expect(markup).not.toContain("cosy-alert__close");
		expect(markup).not.toContain("margin-top: 0 !important");

		expect(markup).toMatch(/<div class="cosy-alert__heading">[\s\S]*?<svg[\s\S]*?<h3 class="cosy-alert__title"><span class="katex"/);
		expect(markup).toContain("（双线体 R）");
		expect(markup).not.toContain("$\\mathbb{R}$");
		expect(markup).toMatch(/<div class="cosy-alert__body[^"]*"><p>这是<strong>实数集<\/strong>说明<\/p>/);

		expect(html).toContain(".cosy-alert.cosy-alert--soft");
		expect(html).toContain("52%");
		expect(html).toMatch(/\.cosy-alert strong,[\s\S]*?color:\s*inherit/);
		expect(html).toContain(".cosy-alert[hidden]");
	});

	it("Alert normalizes danger to error and defaults to soft variant without close button", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(AlertWithCss, {
			props: { type: "danger", title: "危险操作" },
			slots: { default: "请谨慎" },
		});
		const markup = html.replace(/<style[\s\S]*?<\/style>/g, "");
		expect(markup).toContain("cosy-alert--error");
		expect(markup).toContain("cosy-alert--soft");
		expect(markup).not.toContain("cosy-alert--info");
		expect(markup).not.toContain("cosy-alert__close");
		expect(markup).toContain("d=\"m15 9-6 6\"");
	});

	it("Alert renders distinct type icons and respects showIcon=false", async () => {
		const container = await AstroContainer.create();
		const signatures: Record<string, string> = {};
		for (const type of ["info", "success", "warning", "error"]) {
			const html = await container.renderComponent(AlertWithCss, {
				props: { type },
				slots: { default: "内容" },
			});
			const svg = html.match(/<svg class="cosy-alert__icon-svg"[^>]*>[\s\S]*?<\/svg>/)?.[0] ?? "";
			expect(svg).toContain("<svg");
			signatures[type] = svg;
		}
		expect(new Set(Object.values(signatures)).size).toBe(4);
		expect(signatures.warning).toContain("m21.73 18-8-14");
		expect(signatures.success).toContain("m9 12 2 2 4-4");

		const noIcon = await container.renderComponent(AlertWithCss, {
			props: { showIcon: false },
			slots: { default: "无图标" },
		});
		expect(noIcon.replace(/<style[\s\S]*?<\/style>/g, "")).not.toContain("cosy-alert__icon");
	});

	it("Alert wraps titleless inline slot content in a block body and supports icon emoji/tone props", async () => {
		const container = await AstroContainer.create();
		const plain = await container.renderComponent(AlertWithCss, {
			props: { showIcon: false },
			slots: { default: "<span>甲</span><span>乙</span>" },
		});
		expect(plain).toMatch(/<div class="cosy-alert__body[^"]*"><span>甲<\/span><span>乙<\/span><\/div>/);
		expect(plain).not.toContain("<h3");

		const emoji = await container.renderComponent(AlertWithCss, {
			props: { variant: "success", icon: "🎯", tone: "warning" },
			slots: { default: "图标测试" },
		});
		const markup = emoji.replace(/<style[\s\S]*?<\/style>/g, "");
		// 显式 tone/type 优先于误传的 variant 类型名；variant 本身落到 soft
		expect(markup).toContain("cosy-alert--warning");
		expect(markup).toContain("cosy-alert--soft");
		expect(markup).toContain("🎯");
		expect(markup).not.toMatch(/<div[^>]*\s(icon|tone)=/);
	});

	it("Alert supports closable=true with fixed dismiss target and marginY/spacing mapping", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(AlertWithCss, {
			props: { closable: true, marginY: "none", variant: "solid" },
			slots: { default: "可关闭", action: "<button class='custom-act'>操作</button>" },
		});
		const markup = html.replace(/<style[\s\S]*?<\/style>/g, "");
		expect(markup).toContain("cosy-alert--solid");
		expect(markup).toContain("cosy-alert--my-none");
		expect(markup).not.toContain("cosy-alert--my-md");
		expect(markup).toContain("cosy-alert__close");
		expect(markup).toContain("this.closest('.cosy-alert')");
		expect(markup).toContain("custom-act");

		const spaced = await container.renderComponent(AlertWithCss, {
			props: { spacing: "compact" },
			slots: { default: "紧凑间距" },
		});
		expect(spaced).toContain("cosy-alert--my-sm");
		expect(spaced).not.toContain("spacing=");
	});

	it("renderMathInText escapes HTML, skips escaped dollar signs and tolerates bad TeX", () => {
		expect(renderMathInText("$\\mathbb{R}$（集合）")).toContain("class=\"katex\"");
		expect(renderMathInText("$$x^2$$")).toContain("katex-display");

		const escapedCurrency = renderMathInText("价格 \\$5 与 \\$10");
		expect(escapedCurrency).not.toContain("katex");
		expect(escapedCurrency).toContain("$5");
		expect(escapedCurrency).toContain("$10");

		const unsafe = renderMathInText("<img src=x onerror=alert(1)> $a<1$");
		expect(unsafe).not.toContain("<img");
		expect(unsafe).toContain("&lt;img");
		expect(unsafe).toContain("class=\"katex\"");

		expect(() => renderMathInText("$\\frac{1}{$")).not.toThrow();
	});

});
