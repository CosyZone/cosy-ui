import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import ApplePad from "../src/ApplePad.astro";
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

});
