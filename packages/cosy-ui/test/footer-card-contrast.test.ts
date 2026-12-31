import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const pkgDir = path.resolve(import.meta.dirname, "..");

function read(rel: string): string {
	return fs.readFileSync(path.join(pkgDir, rel), "utf8");
}

describe("FooterBottom and ArtListCard small-text contrast", () => {
	it("FooterBottom uses 72% base-content ink without muted opacity compounding", () => {
		const src = read("src/FooterBottom.astro");
		expect(src).not.toContain("var(--color-base-content) 55%, transparent");
		expect(src.split("var(--color-base-content) 72%, transparent").length - 1).toBe(3);
		expect(src).toContain(".site-footer__bottom .cosy-text--sm,\n.site-footer__bottom .cosy-link {\n\tfont-size: inherit;\n\topacity: 1;\n}");
	});

	it("ArtListCard meta text uses AA muted ink in light mode", () => {
		const src = read("src/ArtListCard.astro");
		expect(src).toContain(".cosy-alc-meta {\n\t\tmargin: 0.2rem 0 0;\n\t\tcolor: #6e6e73;");
	});
});

describe("Breadcrumb text contrast", () => {
	const accentInk =
		"color-mix(in srgb, var(--color-primary-ink, var(--color-primary)) 85%, var(--color-base-content, #1d1d1d))";

	it("BreadcrumbBar back, link hover, summary hover and menu items use AA accent ink", () => {
		const src = read("src/BreadcrumbBar.astro");
		expect(src).toContain(`color: var(--cosy-breadcrumb-back-color, ${accentInk});`);
		expect(src.split(`color: var(--cosy-breadcrumb-link-hover-color, ${accentInk});`).length - 1).toBe(2);
		expect(src).toContain(`color: var(--cosy-breadcrumb-menu-link-hover-color, ${accentInk});`);
		expect(src).toContain(`color: var(--cosy-breadcrumb-menu-current-color, ${accentInk});`);
		expect(src).not.toMatch(/color:\s*var\(--cosy-breadcrumb-[a-z-]+,\s*var\(--color-primary\)\)/);
	});

	it("BreadcrumbBar link and static fallback use 72% base-content ink", () => {
		const src = read("src/BreadcrumbBar.astro");
		expect(src).not.toContain("var(--color-base-content) 65%, transparent");
		expect(src.split("var(--color-base-content) 72%, transparent").length - 1).toBe(2);
	});

	it("StickyBreadcrumb link hover, summary hover and menu items use AA accent ink", () => {
		const src = read("src/StickyBreadcrumb.astro");
		expect(src.split(`color: var(--cosy-sticky-link-hover-color, ${accentInk});`).length - 1).toBe(2);
		expect(src).toContain(`color: var(--cosy-sticky-menu-link-hover-color, ${accentInk});`);
		expect(src).toContain(`color: var(--cosy-sticky-menu-current-color, ${accentInk});`);
		expect(src).not.toMatch(/color:\s*var\(--cosy-sticky-[a-z-]+,\s*var\(--color-primary\)\)/);
	});
});
