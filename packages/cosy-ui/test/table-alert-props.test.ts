import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import AlertWithCss from "../src/Alert.astro?container";
import TableWithCss from "../src/Table.astro?container";

const stripStyles = (html: string) => html.replace(/<style[\s\S]*?<\/style>/g, "");

describe("Table size/framed and Alert rest attribute contracts", () => {
	it("Table framed=false renders bare table with size modifier", async () => {
		const container = await AstroContainer.create();
		const framedHtml = await container.renderComponent(TableWithCss, {
			props: { size: "sm", framed: true, class: "t-framed" },
		});
		expect(stripStyles(framedHtml)).toContain("cosy-mdx-table");
		expect(stripStyles(framedHtml)).toContain("cosy-table--sm");

		const bare = await container.renderComponent(TableWithCss, {
			props: { size: "sm", framed: false, class: "t-bare" },
		});
		expect(stripStyles(bare)).not.toContain("cosy-mdx-table");
		expect(stripStyles(bare)).not.toContain("cosy-mdx-table__table");
		expect(stripStyles(bare)).toMatch(/<table class="cosy-table cosy-table--sm t-bare"/);
		const css = readFileSync(new URL("../table.css", import.meta.url), "utf8");
		expect(css).toContain(".cosy-table--sm");
	});

	it("Alert forwards hidden, data-* and aria-* attributes and keeps them closable-free", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(AlertWithCss, {
			props: {
				type: "error",
				variant: "soft",
				closable: false,
				showIcon: false,
				hidden: true,
				"data-error": true,
				"aria-live": "polite",
				role: "alert",
				class: "custom-err",
			},
		});
		const markup = stripStyles(html);
		expect(markup).toContain("cosy-alert--error");
		expect(markup).toContain("cosy-alert--soft");
		expect(markup).toContain("custom-err");
		expect(markup).toMatch(/<div class="[^"]*" role="alert"[^>]*\bhidden\b/);
		expect(markup).toContain("data-error");
		expect(markup).toContain('aria-live="polite"');
		expect(markup).not.toContain("undefined");
		expect(markup).not.toContain("cosy-alert__close");
		expect(markup).not.toContain("cosy-alert__icon");
		expect(html).toContain(".cosy-alert[hidden]");
	});
});
