import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import PaginationWithCss from "../src/Pagination.astro?container";
import { getPageNumbers, renderPaginationHtml } from "../internal/pagination";

const css = readFileSync(new URL("../pagination.css", import.meta.url), "utf8");
const stripStyles = (html: string) => html.replace(/<style[\s\S]*?<\/style>/g, "");

function blockOf(selector: string): string {
	const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
	const m = css.match(new RegExp(`${escaped}\\s*\\{([^}]+)\\}`));
	expect(m, `missing rule for ${selector}`).toBeTruthy();
	return m![1];
}

function oklchToSrgb(Lp: number, C: number, H: number): number[] {
	const L = Lp > 1 ? Lp / 100 : Lp;
	const hr = (H * Math.PI) / 180;
	const a = C * Math.cos(hr), b = C * Math.sin(hr);
	const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
	const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
	const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
	const l = l_ * l_ * l_, m = m_ * m_ * m_, s = s_ * s_ * s_;
	const rl = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
	const gl = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
	const bl = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;
	const gam = (x: number) => {
		const v = Math.max(0, Math.min(1, x));
		return 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
	};
	return [gam(rl), gam(gl), gam(bl)];
}

function parseColor(str: string): number[] {
	if (str.startsWith("#")) {
		const h = str.slice(1);
		return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
	}
	const m = str.match(/oklch\(\s*([\d.]+)%?\s+([\d.]+)\s+([\d.]+)\s*\)/);
	if (!m) throw new Error("bad color " + str);
	return oklchToSrgb(Number(m[1]), Number(m[2]), Number(m[3]));
}

const mixSrgb = (a: number[], b: number[], p: number): number[] =>
	[0, 1, 2].map((i) => (a[i] * p + b[i] * (100 - p)) / 100);

function chan(v: number): number {
	const s = v / 255;
	return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}
function lum(rgb: number[]): number {
	return 0.2126 * chan(rgb[0]) + 0.7152 * chan(rgb[1]) + 0.0722 * chan(rgb[2]);
}
function cr(a: number[], b: number[]): number {
	const l1 = lum(a), l2 = lum(b);
	return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

describe("Pagination default contrast and mobile layout", () => {
	it("wires AA-aware ink/solid tokens with safe fallbacks for rest, hover and current", () => {
		const root = blockOf(".cosy-pagination");
		expect(root).toContain("--_cosy-pag-base-100: var(--color-base-100, #ffffff);");
		expect(root).toContain("--_cosy-pag-primary-solid: var(--color-primary-solid, var(--color-primary, #4b6bfb));");
		expect(root).toContain("--_cosy-pag-primary-ink: var(--color-primary-ink, var(--color-base-content, #1f2937));");

		expect(css).toMatch(/:hover:not\(\.is-disabled\):not\(\.is-current\)/);
		expect(css).toContain("var(--cosy-pagination-btn-hover-color, var(--_cosy-pag-primary-ink))");
		expect(css).toContain("var(--cosy-pagination-current-color, var(--_cosy-pag-primary-ink))");
		expect(css).toContain("var(--color-base-content, #4b5563)");
		expect(css).toContain(":focus-visible");
	});

	it("keeps all public --cosy-pagination-* tokens overridable", () => {
		for (const token of [
			"--cosy-pagination-direction",
			"--cosy-pagination-justify",
			"--cosy-pagination-align",
			"--cosy-pagination-gap",
			"--cosy-pagination-margin",
			"--cosy-pagination-info-color",
			"--cosy-pagination-info-size",
			"--cosy-pagination-controls-gap",
			"--cosy-pagination-page-gap",
			"--cosy-pagination-pages-padding",
			"--cosy-pagination-pages-border",
			"--cosy-pagination-pages-radius",
			"--cosy-pagination-pages-bg",
			"--cosy-pagination-btn-min-width",
			"--cosy-pagination-btn-height",
			"--cosy-pagination-btn-padding",
			"--cosy-pagination-btn-border",
			"--cosy-pagination-btn-radius",
			"--cosy-pagination-btn-bg",
			"--cosy-pagination-btn-color",
			"--cosy-pagination-btn-font-size",
			"--cosy-pagination-btn-font-weight",
			"--cosy-pagination-page-btn-border-color",
			"--cosy-pagination-page-btn-bg",
			"--cosy-pagination-direction-gap",
			"--cosy-pagination-direction-padding-inline",
			"--cosy-pagination-btn-hover-bg",
			"--cosy-pagination-btn-hover-color",
			"--cosy-pagination-btn-hover-border-color",
			"--cosy-pagination-current-bg",
			"--cosy-pagination-current-color",
			"--cosy-pagination-current-font-weight",
			"--cosy-pagination-current-border-color",
			"--cosy-pagination-current-shadow",
			"--cosy-pagination-disabled-opacity",
			"--cosy-pagination-icon-size",
			"--cosy-pagination-ellipsis-color",
			"--cosy-pagination-compact-controls-gap",
		]) {
			expect(css, `missing public token ${token}`).toContain(`var(${token}`);
		}
	});

	it("defaults to non-overflowing mobile layout with icon-only direction buttons and wrapping pages", () => {
		const mediaIdx = css.indexOf("@media (max-width: 44rem)");
		expect(mediaIdx).toBeGreaterThan(0);
		const mobile = css.slice(mediaIdx);
		expect(mobile).toContain("flex-direction: var(--cosy-pagination-direction-mobile, column);");
		expect(mobile).toContain("width: var(--cosy-pagination-controls-width-mobile, 100%);");
		expect(mobile).toContain("justify-content: var(--cosy-pagination-controls-justify-mobile, space-between);");
		expect(mobile).toContain("display: var(--cosy-pagination-direction-label-display-mobile, none);");
		expect(mobile).toContain("min-width: var(--cosy-pagination-btn-min-width-mobile, 2.1rem);");
		expect(mobile).toContain("width: var(--cosy-pagination-ellipsis-width-mobile, 1.15rem);");

		const pages = blockOf(".cosy-pagination .cosy-pagination__pages");
		expect(pages).toContain("flex-wrap: wrap;");
		expect(pages).toContain("max-width: 100%;");
	});

	const themes: Record<string, Record<string, string>> = {
		corporate: {
			base100: "oklch(100% 0 0)", base200: "oklch(93% 0 0)", baseContent: "oklch(22.389% 0.031 278.072)",
			primary: "oklch(58% 0.158 241.966)", primaryContent: "oklch(100% 0 0)",
			primarySolid: "#0069a8", primaryInk: "#0069a8",
		},
		business: {
			base100: "oklch(24.353% 0 0)", base200: "oklch(22.648% 0 0)", baseContent: "oklch(84.87% 0 0)",
			primary: "oklch(41.703% 0.099 251.473)", primaryContent: "oklch(88.34% 0.019 251.473)",
			primarySolid: "oklch(41.703% 0.099 251.473)", primaryInk: "oklch(78% 0.083 245)",
		},
		cupcake: {
			base100: "oklch(97.788% 0.004 56.375)", base200: "oklch(93.982% 0.007 61.449)", baseContent: "oklch(23.574% 0.066 313.189)",
			primary: "oklch(85% 0.138 181.071)", primaryContent: "oklch(43% 0.078 188.216)",
			primarySolid: "oklch(85% 0.138 181.071)", primaryInk: "oklch(43% 0.078 188.216)",
		},
	};

	for (const [name, raw] of Object.entries(themes)) {
		it(`${name}: rest / info / hover / current pass WCAG AA 4.5 with and without AA helper tokens`, () => {
			const t = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, parseColor(v)])) as Record<string, number[]>;
			for (const withHelperTokens of [true, false]) {
				const solid = withHelperTokens ? t.primarySolid : t.primary;
				const ink = withHelperTokens ? t.primaryInk : t.baseContent;
				const hoverBg = mixSrgb(solid, t.base100, 10);
				const currentBg = mixSrgb(solid, t.base100, 12);
				const checks: Array<[string, number]> = [
					["btn rest on base100", cr(t.baseContent, t.base100)],
					["btn rest on base200", cr(t.baseContent, t.base200)],
					["info on base100", cr(t.baseContent, t.base100)],
					["hover fg on hover bg", cr(ink, hoverBg)],
					["current fg on current bg", cr(ink, currentBg)],
					["solid bg with primary-content fallback (token case)", withHelperTokens ? cr(solid, t.primaryContent) : 4.5],
				];
				for (const [label, ratio] of checks) {
					expect(ratio, `${name} (tokens=${withHelperTokens}) ${label} = ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(4.5);
				}
			}
		});
	}
});

describe("Pagination markup contract", () => {
	it("keeps accessible aria-labels on icon-only mobile direction controls and clean data attrs", () => {
		const html = renderPaginationHtml({
			currentPage: 1,
			totalPages: 20,
			mode: "button",
			previousLabel: "Prev",
			nextLabel: "Next",
			infoText: "1-10 of 200",
		});
		expect(html).toContain('class="cosy-pagination__btn cosy-pagination__direction is-disabled" aria-disabled="true" aria-label="Prev"');
		expect(html).toContain('<button type="button" class="cosy-pagination__btn cosy-pagination__direction" aria-label="Next" data-page="2">');
		expect(html).not.toMatch(/<span class="cosy-pagination__btn cosy-pagination__direction is-disabled"[^>]*data-page=/);
		expect(html).toContain('<span class="cosy-pagination__btn is-current" aria-current="page">1</span>');
		expect(html).toContain('class="cosy-pagination__ellipsis" aria-hidden="true"');
		expect(html).toContain('<p class="cosy-pagination__info">1-10 of 200</p>');
		expect(getPageNumbers(10, 20).length).toBeLessThanOrEqual(7);
	});

	it("supports pageLabelTemplate, custom itemDataAttr, compact+infoText and escapes text/attributes", () => {
		const custom = renderPaginationHtml({
			currentPage: 2,
			totalPages: 9,
			mode: "link",
			getHref: (p) => `/list?a=1&b="${p}"`,
			itemDataAttr: "data-shop-page",
			pageLabelTemplate: "Page {page}",
			previousLabel: "<Prev>",
		});
		expect(custom).toContain('data-shop-page="3"');
		expect(custom).toContain('aria-label="Page 3"');
		expect(custom).toContain('href="/list?a=1&amp;b=&quot;3&quot;"');
		expect(custom).toContain("&lt;Prev&gt;");
		expect(custom).toContain(
			'<a class="cosy-pagination__btn cosy-pagination__direction" href="/list?a=1&amp;b=&quot;3&quot;" aria-label="下一页" data-shop-page="3"',
		);
		const linkStart = renderPaginationHtml({
			currentPage: 1,
			totalPages: 3,
			mode: "link",
			getHref: (p) => `/list/${p}`,
			previousLabel: 'Prev "1"',
			nextLabel: "Next",
		});
		expect(linkStart).toContain('aria-disabled="true" aria-label="Prev &quot;1&quot;"');
		expect(linkStart).toContain('<a class="cosy-pagination__btn cosy-pagination__direction" href="/list/2" aria-label="Next"');

		const compactInfo = renderPaginationHtml({
			currentPage: 2,
			totalPages: 5,
			mode: "button",
			compact: true,
			infoText: "Page 2 of 5",
		});
		expect(compactInfo).toContain("cosy-pagination--compact");
		expect(compactInfo).toContain('<p class="cosy-pagination__info">Page 2 of 5</p>');
		expect(compactInfo).not.toContain("cosy-pagination__pages");
	});

	it("renders info-only when totalPages<=1 with simpleInfoText, empty otherwise, and works via <Pagination>", async () => {
		expect(renderPaginationHtml({ currentPage: 1, totalPages: 1 })).toBe("");
		const single = renderPaginationHtml({ currentPage: 1, totalPages: 1, simpleInfoText: "共 3 条" });
		expect(single).toBe('<nav class="cosy-pagination" aria-label="分页导航"><p class="cosy-pagination__info">共 3 条</p></nav>');

		const container = await AstroContainer.create();
		const out = await container.renderComponent(PaginationWithCss, {
			props: { currentPage: 2, totalPages: 12, lang: "en", baseUrl: "/items" },
		});
		const markup = stripStyles(out);
		expect(markup).toContain('class="cosy-pagination"');
		expect(markup).toContain("Previous");
		expect(markup).toContain("Next");
		expect(markup).toContain('aria-current="page"');
		expect(markup).toContain('href="/items?page=3"');
		expect(css).toContain("--cosy-pagination-current-bg");
	});
});
