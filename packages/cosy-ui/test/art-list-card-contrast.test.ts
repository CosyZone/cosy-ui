import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const pkgDir = path.resolve(import.meta.dirname, "..");

const accents = [
	"#0071e3",
	"#0d9488",
	"#d97706",
	"#8b5cf6",
	"#6366f1",
	"#db2777",
	"#2563eb",
];

function read(rel: string): string {
	return fs.readFileSync(path.join(pkgDir, rel), "utf8");
}

type Rgb = [number, number, number];

function hex(value: string): Rgb {
	const h = value.replace("#", "");
	return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;
}

function mix(a: Rgb, b: Rgb, t: number): Rgb {
	return a.map((v, i) => Math.round(v * t + b[i] * (1 - t))) as Rgb;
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

describe("ArtListCard small text and hover contrast", () => {
	const src = read("src/ArtListCard.astro");

	it("uses accent-ink token for count, hover link and meta text", () => {
		expect(src).toContain("--cosy-alc-accent-ink: color-mix(in srgb, var(--cosy-alc-accent, #0071e3) 72%, #000000);");
		expect(src).toContain("--cosy-alc-accent-ink: color-mix(in srgb, var(--cosy-alc-accent, #0071e3) 55%, #ffffff);");
		expect(src.split("color: var(--cosy-alc-accent-ink);").length - 1).toBe(7);
		expect(src).not.toContain("#86868b");
	});

	it("light muted, count and hover text meet AA across accent palette", () => {
		const card = hex("#ffffff");
		const hoverBg = hex("#f5f5f7");
		const muted = hex("#6e6e73");

		expect(contrast(muted, card)).toBeGreaterThanOrEqual(4.5);
		for (const accentHex of accents) {
			const accent = hex(accentHex);
			const countBg = over(accent, card, 0.1);
			const accentInk = mix(accent, hex("#000000"), 0.72);
			expect(contrast(accentInk, countBg), `${accentHex} count`).toBeGreaterThanOrEqual(4.5);
			expect(contrast(accentInk, hoverBg), `${accentHex} hover`).toBeGreaterThanOrEqual(4.5);
		}
	});

	it("dark muted, count and hover text meet AA across accent palette", () => {
		const card = hex("#1c1c1e");
		const hoverBg = over(hex("#ffffff"), card, 0.06);
		const muted = over(hex("#ffffff"), card, 0.62);

		expect(contrast(muted, card)).toBeGreaterThanOrEqual(4.5);
		for (const accentHex of accents) {
			const accent = hex(accentHex);
			const countBg = over(accent, card, 0.26);
			const accentInk = mix(accent, hex("#ffffff"), 0.55);
			expect(contrast(accentInk, countBg), `${accentHex} count`).toBeGreaterThanOrEqual(4.5);
			expect(contrast(accentInk, hoverBg), `${accentHex} hover`).toBeGreaterThanOrEqual(4.5);
		}
	});
});
