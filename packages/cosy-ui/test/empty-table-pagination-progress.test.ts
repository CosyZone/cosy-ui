import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import EmptyStateWithCss from "../src/EmptyState.astro?container";
import ProgressWithCss from "../src/Progress.astro?container";
import TableWithCss from "../src/Table.astro?container";
import { renderPaginationHtml } from "../internal/pagination";

const stripStyles = (html: string) => html.replace(/<style[\s\S]*?<\/style>/g, "");

describe("EmptyState, Table, Pagination and Progress enhancements", () => {
	it("EmptyState supports size, iconClass and icon slot", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(EmptyStateWithCss, {
			props: {
				title: "暂无内容",
				description: "稍后再试",
				size: "sm",
				class: "custom-empty",
			},
			slots: { icon: '<svg data-test-icon></svg>', default: "<button>重试</button>" },
		});
		const markup = stripStyles(html);
		expect(markup).toContain("cosy-empty-state");
		expect(markup).toContain("cosy-empty-state--sm");
		expect(markup).toContain("custom-empty");
		expect(markup).toContain("cosy-empty-state__icon");
		expect(markup).toContain("data-test-icon");
		expect(markup).toContain("cosy-empty-state__title");
		expect(markup).toContain("暂无内容");
		expect(markup).not.toContain("cosy-empty-state--md");

		const withIconClass = await container.renderComponent(EmptyStateWithCss, {
			props: { icon: "SearchIcon", title: "空", iconClass: "custom-icon" },
		});
		expect(stripStyles(withIconClass)).toContain("custom-icon");
		expect(html).toContain("--cosy-empty-icon-size");
		expect(html).toContain("--cosy-empty-action-gap");
		expect(html).toContain(".cosy-empty-state--lg");
	});

	it("Table supports wrapperClass, stickyHeader, hover, caption and extracted table.css", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(TableWithCss, {
			props: {
				wrapperClass: "custom-wrap",
				stickyHeader: true,
				hover: true,
				caption: "数据来源",
				class: "custom-table",
			},
			slots: { default: "<tbody><tr><td>1</td></tr></tbody>" },
		});
		const markup = stripStyles(html);
		expect(markup).toContain("cosy-prose-exclude cosy-mdx-table custom-wrap");
		expect(markup).toContain("cosy-table--sticky");
		expect(markup).toContain("cosy-table--hover");
		expect(markup).toContain("cosy-table__caption");
		expect(markup).toContain("数据来源");
		expect(markup).toContain("custom-table");

		const bare = await container.renderComponent(TableWithCss, {
			props: { framed: false, stickyHeader: true, wrapperClass: "ignored-wrap" },
			slots: { default: "<tbody></tbody>" },
		});
		const bareMarkup = stripStyles(bare);
		expect(bareMarkup).not.toContain("ignored-wrap");
		expect(bareMarkup).toContain("cosy-table--sticky");

		const css = readFileSync(new URL("../table.css", import.meta.url), "utf8");
		for (const token of [
			"--cosy-table-cell-padding-block",
			"--cosy-table-row-hover-bg",
			"--cosy-table-sticky-bg",
			"--cosy-table-caption-size",
		]) {
			expect(css).toContain(token);
		}
		expect(css).toContain(".cosy-table--hover");
		expect(css).toContain(".cosy-table--sticky");
		expect(css).toContain(".cosy-mdx-table");
	});

	it("renderPaginationHtml supports compact mode without page list", () => {
		const compact = renderPaginationHtml({
			currentPage: 2,
			totalPages: 5,
			mode: "button",
			compact: true,
			itemDataAttr: 'data-page="x"',
		});
		expect(compact).toContain("cosy-pagination--compact");
		expect(compact).toContain("cosy-pagination__controls");
		expect(compact).not.toContain("cosy-pagination__pages");
		expect(compact).toContain("data-page=\"x\"");

		const full = renderPaginationHtml({
			currentPage: 2,
			totalPages: 5,
			mode: "button",
		});
		expect(full).not.toContain("cosy-pagination--compact");
		expect(full).toContain("cosy-pagination__pages");

		const css = readFileSync(new URL("../pagination.css", import.meta.url), "utf8");
		expect(css).toContain(".cosy-pagination--compact");
		expect(css).toContain("--cosy-pagination-compact-controls-gap");
	});

	it("Progress applies tone class and tokenized track/fill CSS", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(ProgressWithCss, {
			props: { value: 40, tone: "success", size: "sm", label: "进度" },
		});
		const markup = stripStyles(html);
		expect(markup).toContain("cosy-progress");
		expect(markup).toContain("cosy-progress--success");
		expect(markup).toContain("cosy-progress--sm");
		expect(html).toContain("--cosy-progress-tone-color");
		expect(html).toContain("--cosy-progress-track");
		expect(html).toContain("--cosy-progress-fill");
		expect(html).toContain(".cosy-progress--warning");
	});
});
