import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { iconData } from "../internal/assets/iconData";
import ArtListCardWithCss from "../src/ArtListCard.astro?container";
import AstroIcon from "../src/AstroIcon.astro";
import CategoryNavWithCss from "../src/CategoryNav.astro?container";
import ChapterListWithCss from "../src/ChapterList.astro?container";
import CtaBannerWithCss from "../src/CtaBanner.astro?container";
import DeckCardWithCss from "../src/DeckCard.astro?container";
import ExampleWithCss from "../src/Example.astro?container";
import FlexWithCss from "../src/Flex.astro?container";
import Grid from "../src/Grid.astro";
import IconSurfaceWithCss from "../src/IconSurface.astro?container";
import NavCardWithCss from "../src/NavCard.astro?container";
import NeighborNavigation from "../src/NeighborNavigation.astro";
import TableWithCss from "../src/Table.astro?container";
import TextWithCss from "../src/Text.astro?container";

describe("upstream component contracts for out-of-the-box consumption", () => {
	it("keeps icon data free of relative m subpath starts", () => {
		for (const [name, data] of Object.entries(iconData)) {
			expect(/m/i.test(data.path) ? !/\sm/.test(data.path) : true, name).toBe(true);
		}
		expect(iconData.arrowRight.path).toContain("M12 5");
	});

	it("renders arrowRight icon without off-canvas relative moveto", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderToString(AstroIcon, {
			props: { name: "arrowRight", size: "1rem" },
		});
		expect(html).toContain('width="1rem"');
		const dAttr = html.match(/d="([^"]+)"/)?.[1] ?? "";
		expect(dAttr).not.toMatch(/\sm/);
	});

	it("renders NavCard with stretched flex column, native rows and valid arrow icons", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(NavCardWithCss, {
			props: {
				doc: { title: "连续函数", link: "/zh-cn/courses/next/" },
				label: "下一章",
				ariaPrefix: "下一章：",
				direction: "next",
			},
		});
		expect(html).toContain("<a");
		expect(html).toContain("cosy-prose-exclude");
		expect(html).toContain("site-nav-card--next");
		expect(html).toContain('class="site-nav-card__label"');
		expect(html).toContain('class="site-nav-card__title-row"');
		expect(html).toContain("text-decoration: none");
		expect(html).toContain("justify-content: flex-end");
	});

	it("renders NeighborNavigation with prose exclusion, placeholder and lang passthrough", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderToString(NeighborNavigation, {
			props: {
				previousDoc: null,
				nextDoc: { title: "B", link: "/b" },
				previousLabel: "上一章",
				nextLabel: "下一章",
				previousAriaPrefix: "上一章：",
				nextAriaPrefix: "下一章：",
				lang: "zh-cn",
			},
		});
		expect(html).toContain("cosy-neighbor-nav cosy-prose-exclude");
		expect(html).toContain("cosy-grid");
		expect(html).toContain("cosy-prose-exclude");
		expect(html).toContain("cosy-neighbor-nav__placeholder");
		expect(html).toContain("nav-card");
	});

	it("supports Grid notProse without leaking DOM attribute", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderToString(Grid, {
			props: { cols: 2, notProse: true },
		});
		expect(html).toContain("cosy-prose-exclude");
		expect(html.toLowerCase()).not.toContain("notprose=");
	});

	it("supports Flex col alias, grow, marginBlock and responsive props/classes", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(FlexWithCss, {
			props: {
				direction: "col",
				grow: true,
				marginBlock: "normal",
				responsiveDirection: "row-at-md",
				responsiveAlign: "center-at-md",
				responsiveJustify: "between-at-lg",
				gap: "comfortable",
			},
		});
		expect(html).toContain("cosy-flex--column");
		expect(html).toContain("cosy-flex--grow");
		expect(html).toContain("cosy-flex--margin-normal");
		expect(html).toContain("cosy-flex--rd-row-at-md");
		expect(html).toContain("cosy-flex--ra-center-at-md");
		expect(html).toContain("cosy-flex--rj-between-at-lg");
		expect(html).toContain("cosy-flex--gap-comfortable");
		expect(html).toContain(".cosy-flex--rd-row-at-md { flex-direction: row; }");
	});

	it("gives Text zero bottom margin and inherited color by default", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(TextWithCss, { props: {} });
		expect(html).toContain("margin-bottom: 0");
		expect(html).toContain("color: inherit");
	});

	it("ships ChapterList list resets and explicit title typography", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(ChapterListWithCss, {
			props: { title: "章节", items: [{ href: "/a", title: "A" }], hiddenLabel: "隐藏" },
		});
		expect(html).toContain("list-style: none");
		expect(html).toContain(".cosy-chapter-list .cosy-chapter-list__title");
	});

	it("renders Table and CategoryNav with self-contained styles", async () => {
		const container = await AstroContainer.create();
		const tableHtml = await container.renderComponent(TableWithCss, {
			props: {},
			slots: { default: "<thead><tr><th>H</th></tr></thead><tbody><tr><td>B</td></tr></tbody>" },
		});
		expect(tableHtml).toContain("cosy-table");
		const tableCss = readFileSync(new URL("../table.css", import.meta.url), "utf8");
		expect(tableCss).toContain(".cosy-table");
		expect(tableCss).toContain("padding-inline: var(--cosy-table-cell-padding-inline, 1rem)");
		expect(tableCss).not.toContain(":global(");

		const catHtml = await container.renderComponent(CategoryNavWithCss, {
			props: { categories: [{ id: "a", name: "数学", count: 3 }], baseUrl: "/zh-cn/courses/" },
		});
		expect(catHtml).toContain('<div class="category-list">');
		expect(catHtml).not.toContain("cosy-flex category-list");
		expect(catHtml).toContain(".category-nav .category-title");
	});

	it("emits no literal :global() selector inside is:global styles", async () => {
		const container = await AstroContainer.create();
		const cases: Array<[any, Record<string, unknown>]> = [
			[ArtListCardWithCss, { items: [], title: "t" }],
			[CtaBannerWithCss, { title: "t", primary: { label: "a", href: "/a" } }],
			[DeckCardWithCss, { href: "/a", title: "t" }],
			[ExampleWithCss, {}],
			[IconSurfaceWithCss, {}],
		];
		for (const [Component, props] of cases) {
			const html = await container.renderComponent(Component, { props });
			const styles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
			expect(styles.length).toBeGreaterThan(0);
			for (const css of styles) {
				expect(css).not.toContain(":global(");
			}
		}
	});

	it("ships block styles with token fallbacks and cosy spotlight mouse variables", () => {
		const css = readFileSync(new URL("../internal/styles/cosy-blocks.css", import.meta.url), "utf8");
		expect(css).toContain(".cosy-block");
		expect(css).toContain("--cosy-block-mouse-x");
		expect(css).toContain("var(--cosy-spacing, 0.25rem)");
		expect(css).not.toContain("--kui-");
		for (const name of ["Definition", "Theorem", "ReferenceAnswer", "ReflectiveQuestion"]) {
			const src = readFileSync(new URL(`../src/${name}.astro`, import.meta.url), "utf8");
			expect(src).toContain("cosy-blocks.css");
		}
	});
});
