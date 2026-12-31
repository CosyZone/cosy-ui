import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const pkgDir = path.resolve(import.meta.dirname, "..");

function read(rel: string): string {
	return fs.readFileSync(path.join(pkgDir, rel), "utf8");
}

describe("exam dark mode contracts", () => {
	it("Button dark overrides use zero-specificity :where scope so exam classes win", () => {
		const btn = read("src/Button.astro");
		expect(btn).not.toContain(":is(html.dark");
		expect(btn).not.toContain(":is( html.dark");
		expect(
			btn.split(":where(html.dark, html[data-theme=\"dark\"], html[data-theme=\"business\"]) .cosy-btn")
				.length - 1,
		).toBeGreaterThanOrEqual(10);
	});

	it("Hero exam variant provides dark defaults via private fallback tokens", () => {
		const hero = read("src/HeroSection.astro");
		expect(hero).toContain("html.dark .cosy-hero--exam");
		expect(hero).toContain("--_hero-exam-surface: #1c1c1e");
		expect(hero).toContain("--_hero-exam-ink: #f5f5f7");
		expect(hero).toContain("var(--cosy-hero-exam-surface, var(--_hero-exam-surface))");
		expect(hero).toContain("var(--cosy-hero-exam-ink, var(--_hero-exam-ink))");
		expect(hero).toContain("var(--cosy-hero-exam-ink-2, var(--_hero-exam-ink-2))");
		expect(hero).toContain("var(--cosy-hero-exam-muted, var(--_hero-exam-muted))");
		expect(hero).not.toContain("var(--cosy-hero-exam-surface, #ffffff)");
		expect(hero).not.toContain("var(--cosy-hero-exam-ink, #1d1d1f)");
		expect(hero).not.toContain("var(--cosy-hero-exam-ink-2, #3a3a3c)");
	});

	it("exam-paper.css bridges hero tokens and hardens active/hover/tag contrast", () => {
		const css = read("exam-paper.css");
		expect(css).toContain("--cosy-hero-exam-surface: var(--cosy-paper-surface)");
		expect(css).toContain("--cosy-hero-exam-ink: var(--cosy-paper-ink)");
		expect(css).toContain("html.dark .exam-paper-content .exam-paper-answer .cosy-block__tag");
		expect(css).toContain(".exam-paper-sheet-num.cosy-btn.is-active:hover");
		expect(css).toContain("html.dark .exam-paper-sheet-num.cosy-btn.is-active:hover");
		expect(css).toContain(".exam-paper-outline-head.cosy-btn.is-active:hover");
		expect(css).toContain("html.dark .exam-paper .cosy-hero-exam__kicker");
		expect(css).toContain(".exam-paper-tool.cosy-btn[aria-pressed=\"true\"]:hover");
	});

	it("exam-paper-rich.css bridges hero tokens and hardens active/hover/tag contrast", () => {
		const css = read("exam-paper-rich.css");
		expect(css).toContain("--cosy-hero-exam-surface: var(--cosy-paper-rich-surface)");
		expect(css).toContain("--cosy-hero-exam-ink: var(--cosy-paper-rich-ink)");
		expect(css).toContain("--cosy-paper-rich-muted: #6e6e73");
		expect(css).not.toContain("--cosy-paper-rich-muted: #86868b");
		expect(css).toContain("html.dark .exam-paper-rich-content .exam-paper-rich-answer .cosy-block__tag");
		expect(css).toContain(".exam-paper-rich-sheet-num.cosy-btn.is-active:hover");
		expect(css).toContain("html.dark .exam-paper-rich-sheet-num.cosy-btn.is-active:hover");
		expect(css).toContain(".exam-paper-rich-outline-head.cosy-btn.is-active:hover");
		expect(css).toContain("html.dark .exam-paper-rich .cosy-hero-exam__kicker");
		expect(css).toContain(".exam-paper-rich-tool.cosy-btn[aria-pressed=\"true\"]:hover");
	});

	it("exam-paper.css resolves solid pressed state and AA blue ink tokens", () => {
		const css = read("exam-paper.css");
		expect(css).toContain("--_paper-blue-ink: color-mix(in srgb, var(--cosy-paper-blue) 85%, #000000)");
		expect(css).toContain("--_paper-blue-ink: color-mix(in srgb, var(--cosy-paper-blue) 65%, #ffffff)");
		expect(css).toContain("html.dark .exam-paper-tool--solid.cosy-btn[aria-pressed=\"true\"]:hover");
		for (const sel of [
			".exam-paper-overview-badge",
			".exam-paper-part",
			".exam-paper-q-no",
			".exam-paper-content .exam-paper-answer > .cosy-collapse__title",
		]) {
			const start = css.indexOf("\n" + sel + " {");
			expect(start).toBeGreaterThan(-1);
			expect(css.slice(start, css.indexOf("}", start))).toContain("color: var(--_paper-blue-ink);");
		}
	});

	it("exam-paper-rich.css resolves solid pressed state and AA blue ink tokens", () => {
		const css = read("exam-paper-rich.css");
		expect(css).toContain("--_paper-rich-blue-ink: color-mix(in srgb, var(--cosy-paper-rich-blue) 85%, #000000)");
		expect(css).toContain("--_paper-rich-blue-ink: color-mix(in srgb, var(--cosy-paper-rich-blue) 65%, #ffffff)");
		expect(css).toContain("html.dark .exam-paper-rich-tool--solid.cosy-btn[aria-pressed=\"true\"]:hover");
		for (const sel of [
			".exam-paper-rich-part",
			".exam-paper-rich-q-no",
			".exam-paper-rich-pager-dir",
			".exam-paper-rich-content .exam-paper-rich-answer > .cosy-collapse__title",
		]) {
			const start = css.indexOf("\n" + sel + " {");
			expect(start).toBeGreaterThan(-1);
			expect(css.slice(start, css.indexOf("}", start))).toContain("color: var(--_paper-rich-blue-ink);");
		}
	});

	it("Hero exam description mixes muted with ink for AA contrast on gradient", () => {
		const hero = read("src/HeroSection.astro");
		expect(hero).toContain(
			"color: color-mix(in srgb, var(--cosy-hero-exam-muted, var(--_hero-exam-muted)) 85%, var(--cosy-hero-exam-ink, var(--_hero-exam-ink)));",
		);
	});
});
