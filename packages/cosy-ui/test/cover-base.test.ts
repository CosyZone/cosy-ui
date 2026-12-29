import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import CoverBaseWithCss from "../src/CoverBase.astro?container";
import IconWithCss from "../src/Icon.astro?container";
import BookIcon from "../src/SearchIcon.astro";

describe("CoverBase and Icon upstream contracts", () => {
	it("exports CoverBase from package index and icons/tokens via package exports", async () => {
		const pkg = JSON.parse(
			readFileSync(new URL("../package.json", import.meta.url), "utf8"),
		);
		expect(pkg.exports["./icons"]).toBeTruthy();
		expect(pkg.exports["./tokens.css"]).toBeTruthy();
		const indexSrc = readFileSync(new URL("../index.ts", import.meta.url), "utf8");
		expect(indexSrc).toContain('export { default as CoverBase } from "./src/CoverBase.astro";');
	});

	it("renders CoverBase with default decorations, title, tags and scoped styles", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(CoverBaseWithCss, {
			props: {
				title: "高等数学",
				subtitle: "副标题",
				description: "描述",
				mainIcon: BookIcon,
				tags: ["真题", "解析"],
			},
		});
		expect(html).toContain("cosy-cover-base");
		expect(html).not.toContain("gaokao-cover");
		expect(html).toContain("高等数学");
		expect(html).toContain("真题");
		expect(html).toContain('data-position="top-left"');
		expect(html).toContain("cosy-cover-base-pulse");
	});

	it("renders CoverBase split layout with external icon components and top decorations", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(CoverBaseWithCss, {
			props: {
				title: "Split 封面",
				mainIcon: BookIcon,
				layout: "split",
				headingLevel: 2,
				featureIcons: [
					{ icon: BookIcon, delay: 0.1 },
					{ icon: BookIcon, delay: 0.2 },
				],
				decorationIcons: [{ icon: BookIcon, position: "bottom-left", delay: 0.3 }],
				topDecorationIcons: [{ icon: BookIcon, delay: 0.5 }],
			},
		});
		expect(html).toContain("Split 封面");
		expect(html).toContain('data-layout="split"');
		expect(html).toContain('data-position="bottom-left"');
		expect(html).toContain("cosy-cover-base__top-decorations");
		expect(html).toContain("cosy-cover-base__feature-grid");
	});

	it("ships self-contained Icon size and tone styles", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(IconWithCss, {
			props: { icon: BookIcon, size: "3xl", tone: "primary" },
		});
		expect(html).toContain("cosy-icon--3xl");
		expect(html).toContain("cosy-icon--primary");
		expect(html).toContain(".cosy-icon--3xl");
		expect(html).toContain("width: 4rem");
	});
});
