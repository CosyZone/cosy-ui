import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const pkgDir = path.resolve(import.meta.dirname, "..");
const src = fs
	.readFileSync(path.join(pkgDir, "src/HeroSection.astro"), "utf8")
	.replace(/\s+/g, " ");

type Rgb = [number, number, number];

function hex(value: string): Rgb {
	const h = value.replace("#", "");
	return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;
}

function over(fg: Rgb, bg: Rgb, alpha: number): Rgb {
	return bg.map((v, i) => Math.round(fg[i] * alpha + v * (1 - alpha))) as Rgb;
}

function lum([r, g, b]: Rgb): number {
	const f = (v: number) => {
		const c = v / 255;
		return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	};
	return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function contrast(a: Rgb, b: Rgb): number {
	const l1 = lum(a);
	const l2 = lum(b);
	return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

describe("HeroSection catalog default theme contrast", () => {
	it("routes catalog colors through public tokens with internal fallbacks", () => {
		for (const name of ["bg", "fg", "muted", "accent", "chip-bg", "chip-fg", "stat-bg", "stat-border", "border"]) {
			expect(src).toContain(`--cosy-hero-catalog-${name}, var(--_hero-catalog-${name})`);
		}
		expect(src).toContain("html.dark .cosy-hero--catalog");
	});

	it("light default palette meets AA on hero and stat surfaces", () => {
		const bg = hex("#f8fbff");
		const fg = hex("#10203a");
		const muted = hex("#516077");
		const accent = hex("#0063c7");
		const chipBg = over(hex("#ffffff"), bg, 0.9);
		const chipFg = hex("#0063c7");
		const statBg = over(hex("#ffffff"), bg, 0.7);

		expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
		expect(contrast(muted, bg)).toBeGreaterThanOrEqual(4.5);
		expect(contrast(accent, bg)).toBeGreaterThanOrEqual(4.5);
		expect(contrast(chipFg, chipBg)).toBeGreaterThanOrEqual(4.5);
		expect(contrast(muted, statBg)).toBeGreaterThanOrEqual(4.5);
		expect(contrast(fg, statBg)).toBeGreaterThanOrEqual(4.5);
	});

	it("dark default palette meets AA on hero and stat surfaces", () => {
		const bg = hex("#0f1828");
		const fg = hex("#f5f7fb");
		const muted = hex("#aebbd0");
		const accent = hex("#64a8ff");
		const chipBg = over(hex("#ffffff"), bg, 0.1);
		const chipFg = hex("#64a8ff");
		const statBg = over(hex("#ffffff"), bg, 0.06);

		expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
		expect(contrast(muted, bg)).toBeGreaterThanOrEqual(4.5);
		expect(contrast(accent, bg)).toBeGreaterThanOrEqual(4.5);
		expect(contrast(chipFg, chipBg)).toBeGreaterThanOrEqual(4.5);
		expect(contrast(muted, statBg)).toBeGreaterThanOrEqual(4.5);
		expect(contrast(fg, statBg)).toBeGreaterThanOrEqual(4.5);
	});
});
