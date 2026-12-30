import { readFileSync } from "node:fs";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import { getPageNumbers, renderPaginationHtml } from "../internal/pagination";
import { renderFilterChipsHtml } from "../internal/filter-chips";
import PaginationWithCss from "../src/Pagination.astro?container";
import FilterChipsWithCss from "../src/FilterChips.astro?container";
import StatCards from "../src/StatCards.astro";
import EmptyState from "../src/EmptyState.astro";

describe("getPageNumbers", () => {
	it("returns all pages when totalPages <= 7", () => {
		expect(getPageNumbers(1, 1)).toEqual([1]);
		expect(getPageNumbers(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
	});

	it("windows pages near start, middle, and end", () => {
		expect(getPageNumbers(2, 10)).toEqual([1, 2, 3, "...", 10]);
		expect(getPageNumbers(5, 10)).toEqual([1, "...", 4, 5, 6, "...", 10]);
		expect(getPageNumbers(9, 10)).toEqual([1, "...", 8, 9, 10]);
	});
});

describe("renderPaginationHtml", () => {
	it("renders link mode with hrefs, current span, disabled prev and ellipsis", () => {
		const html = renderPaginationHtml({
			currentPage: 1,
			totalPages: 10,
			getHref: (p) => `/pages/${p}/`,
			infoText: "共 10 页",
		});
		expect(html).toContain('<nav class="cosy-pagination" aria-label="分页导航">');
		expect(html).toContain('<p class="cosy-pagination__info">共 10 页</p>');
		expect(html).toContain('class="cosy-pagination__btn cosy-pagination__direction is-disabled" aria-disabled="true"');
		expect(html).not.toContain('href="/pages/0/"');
		expect(html).toContain('href="/pages/2/"');
		expect(html).toContain('aria-current="page">1</span>');
		expect(html).toContain('…</span>');
		expect(html).toContain('data-page="2"');
	});

	it("renders simpleInfoText for single page and empty string otherwise", () => {
		expect(renderPaginationHtml({ currentPage: 1, totalPages: 1 })).toBe("");
		const single = renderPaginationHtml({ currentPage: 1, totalPages: 1, simpleInfoText: "仅 1 页", className: "extra" });
		expect(single).toContain('class="cosy-pagination extra"');
		expect(single).toContain('<p class="cosy-pagination__info">仅 1 页</p>');
		expect(single).not.toContain("cosy-pagination__controls");
	});

	it("renders button mode data-page and extra attrs and escapes XSS", () => {
		const html = renderPaginationHtml({
			currentPage: 2,
			totalPages: 8,
			mode: "button",
			previousLabel: '<img src=x onerror="1">',
			nextLabel: '下一页 & "go"',
			prevExtraAttr: "data-theater-previous",
			nextExtraAttr: 'data-rank-page-dir="next"',
			pagesExtraAttr: "data-rank-pages",
			style: "--cosy-pagination-current-bg: #111",
		});
		expect(html).toContain('<button type="button"');
		expect(html).not.toContain("<img");
		expect(html).toContain("&lt;img");
		expect(html).toContain("下一页 &amp; &quot;go&quot;");
		expect(html).toContain("data-theater-previous");
		expect(html).toContain('data-rank-page-dir="next"');
		expect(html).toContain("data-rank-pages");
		expect(html).toMatch(/<button[^>]*cosy-pagination__direction[^>]*data-page="1"/);
		expect(html).toContain('data-page="3"');
		expect(html).toContain('style="--cosy-pagination-current-bg: #111"');
	});

	it("escapes getHref URLs", () => {
		const html = renderPaginationHtml({ currentPage: 2, totalPages: 3, getHref: () => '/?a=1&b="2"' });
		expect(html).toContain('href="/?a=1&amp;b=&quot;2&quot;"');
	});
});

describe("Pagination.astro", () => {
	it("renders via AstroContainer with custom tokens and getHref", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(PaginationWithCss, {
			props: {
				currentPage: 1,
				totalPages: 4,
				getHref: (p: number) => `/pages/${p}/`,
				style: "--cosy-pagination-current-bg: #222",
				previousLabel: "Prev",
			},
		});
		expect(html).toContain('class="cosy-pagination"');
		expect(html).toContain("--cosy-pagination-current-bg: #222");
		expect(html).toContain('href="/pages/2/"');
		expect(html).toContain("cosy-pagination__direction-text");
		const css = readFileSync(new URL("../pagination.css", import.meta.url), "utf8");
		expect(css).toContain("var(--cosy-pagination-current-bg");
	});
});

describe("FilterChips", () => {
	it("renderFilterChipsHtml handles active, attrs, count and escaping", () => {
		const html = renderFilterChipsHtml({
			options: [{ value: "all", label: "全部", count: 0 }, { value: '<b>"x"', label: "<script>" }],
			activeValue: "all",
			label: "类型",
			filterKey: "kind",
			chipDataAttr: "data-ovu-chip",
			style: "--cosy-chip-active-bg: #000",
		});
		expect(html).toContain('role="group"');
		expect(html).toContain("cosy-filter-chips__label");
		expect(html).toContain('data-value="all"');
		expect(html).toContain('data-filter="kind"');
		expect(html).toContain("data-ovu-chip");
		expect(html).toContain('aria-pressed="true"');
		expect(html).toContain('aria-pressed="false"');
		expect(html).toContain("is-active");
		expect(html).toContain('<small class="cosy-filter-chips__count">0</small>');
		expect(html).not.toContain("<script>");
		expect(html).toContain("&lt;script&gt;");
		expect(html).toContain('style="--cosy-chip-active-bg: #000"');
	});

	it("renders variant, size, scrollOnMobile, disabled and per-option attrs", () => {
		const html = renderFilterChipsHtml({
			options: [
				{ value: "a", label: "A", disabled: true, title: "不可选", attrs: { "data-extra": "1" } },
				{ value: "b", label: "B" },
			],
			activeValue: "b",
			variant: "outlined",
			size: "sm",
			scrollOnMobile: true,
			label: "筛选",
			labelWidth: "auto",
			id: "chips-1",
			attrs: { "data-root": "yes" },
		});
		expect(html).toContain("cosy-filter-chips--outlined");
		expect(html).toContain("cosy-filter-chips--sm");
		expect(html).toContain("cosy-filter-chips--scroll-mobile");
		expect(html).toContain("--cosy-chip-label-width: auto");
		expect(html).toContain('id="chips-1"');
		expect(html).toContain('data-root="yes"');
		expect(html).toContain('disabled aria-disabled="true"');
		expect(html).toContain('title="不可选"');
		expect(html).toContain('data-extra="1"');
		const css = readFileSync(new URL("../filter-chips.css", import.meta.url), "utf8");
		expect(css).toContain(".cosy-filter-chips--soft");
		expect(css).toContain(".cosy-filter-chips--outlined");
		expect(css).toContain(".cosy-filter-chips--scroll-mobile");
	});

	it("FilterChips.astro matches HTML builder body and forwards class/style", async () => {
		const container = await AstroContainer.create();
		const opts = { options: [{ value: "a", label: "A", count: 3 }], activeValue: "a", className: "extra", style: "--cosy-chip-gap: 1rem" };
		const html = await container.renderComponent(FilterChipsWithCss, { props: opts });
		expect(html).toContain(renderFilterChipsHtml(opts));
		expect(html).toContain('class="cosy-filter-chips extra"');
		const css = readFileSync(new URL("../filter-chips.css", import.meta.url), "utf8");
		expect(css).toContain("var(--cosy-chip-active-bg");
	});
});

describe("StatCards.astro", () => {
	it("renders items, unit, footnote and columns variable", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(StatCards, {
			props: {
				columns: 3,
				class: "custom-stats",
				items: [
					{ label: "总人数", value: "1,234", unit: "人", footnote: "较昨日 +2%" },
					{ label: "通过率", value: "98%" },
				],
			},
		});
		expect(html).toContain("cosy-stat-cards");
		expect(html).toContain("custom-stats");
		expect(html).toContain("--cosy-stat-columns: 3");
		expect(html).toContain("1,234");
		expect(html).toContain("<small");
		expect(html).toContain("人</small>");
		expect(html).toContain("较昨日 +2%");
	});
});

describe("EmptyState.astro enhancements", () => {
	it("forwards id/hidden and omits action wrapper when slot is empty", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(EmptyState, {
			props: { id: "empty-1", hidden: true, title: "空", style: "--cosy-empty-padding: 1rem" },
		});
		expect(html).toContain('id="empty-1"');
		expect(html).toContain("hidden");
		expect(html).toContain("cosy-empty-state");
		expect(html).not.toContain("cosy-empty-state__action");

		const withSlot = await container.renderComponent(EmptyState, {
			props: { title: "空" },
			slots: { default: "<button>重试</button>" },
		});
		expect(withSlot).toContain("cosy-empty-state__action");
		expect(withSlot).toContain("<button>重试</button>");
	});
});

import Container from "../src/Container.astro";

describe("review follow-ups", () => {
	it("FilterChips chipDataAttr emits attribute value equal to option value", () => {
		const html = renderFilterChipsHtml({
			options: [
				{ value: "all", label: "全部" },
				{ value: "jp", label: "日本" },
			],
			activeValue: "jp",
			chipDataAttr: "data-ovu-chip",
		});
		expect(html).toContain('data-ovu-chip="all"');
		expect(html).toContain('data-ovu-chip="jp"');
	});

	it("link-mode Pagination emits data-page on prev and next links", () => {
		const html = renderPaginationHtml({
			currentPage: 2,
			totalPages: 5,
			mode: "link",
			baseUrl: "/books/",
		});
		expect(html).toMatch(/<a[^>]*class="[^"]*cosy-pagination__direction[^"]*"[^>]*data-page="1"/);
		expect(html).toMatch(/<a[^>]*data-page="3"/);
	});

	it("Container preserves string and object style custom properties as CSS text", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderToString(Container, {
			props: { style: "--cosy-custom-a: 1px; color: rgb(1, 2, 3);" },
			slots: { default: "body" },
		});
		expect(html).toContain("--cosy-custom-a: 1px");
		expect(html).toContain("color: rgb(1, 2, 3)");
		expect(html).not.toContain('style="0:');
	});
});
