import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const pkgDir = path.resolve(import.meta.dirname, "..");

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

describe("CtaBanner text and button contrast", () => {
	const src = read("src/CtaBanner.astro");

	it("wires kicker, facts icons, primary and outline buttons to AA tokens", () => {
		expect(src).toContain("color: var(--cosy-cta-blue-ink);");
		expect(src).not.toContain("\n\t\tcolor: var(--cosy-cta-blue);");
		expect(src.split("--cosy-btn-bg: var(--cosy-cta-btn-bg);").length - 1).toBe(1);
		expect(src.split("--cosy-btn-dark-bg: var(--cosy-cta-btn-bg);").length - 1).toBe(1);
		expect(src).toContain("background: var(--cosy-cta-btn-hover-bg);\n\t\tcolor: #ffffff;");
		expect(src).toContain("background: var(--cosy-cta-outline-hover-bg);\n\t\tcolor: var(--cosy-cta-blue-ink);");
	});

	it("light muted/faint, kicker ink and primary button meet AA on banner surfaces", () => {
		const blue = hex("#0071e3");
		const bannerStart = over(blue, hex("#ffffff"), 0.1);
		const bannerMid = hex("#ffffff");
		const bannerEnd = over(hex("#30d1bc"), hex("#ffffff"), 0.09);
		const kickerBg = over(blue, bannerStart, 0.09);
		const muted = hex("#5f5f66");
		const blueInk = mix(blue, hex("#000000"), 0.8);

		for (const bg of [bannerStart, bannerMid, bannerEnd]) {
			expect(contrast(muted, bg)).toBeGreaterThanOrEqual(4.5);
		}
		expect(contrast(blueInk, kickerBg)).toBeGreaterThanOrEqual(4.5);
		expect(contrast(blueInk, hex("#e8f1fd"))).toBeGreaterThanOrEqual(4.5);

		for (const t of [0.9, 0.84]) {
			expect(contrast(hex("#ffffff"), mix(blue, hex("#000000"), t))).toBeGreaterThanOrEqual(4.5);
		}
		for (const stop of ["#0062c4", "#0069d6", "#0f766e"]) {
			for (const bg of [bannerStart, bannerMid, bannerEnd]) {
				expect(contrast(hex(stop), bg)).toBeGreaterThanOrEqual(4.5);
			}
		}
	});

	it("dark muted/faint, kicker ink and primary button meet AA on banner surfaces", () => {
		const blue = hex("#2997ff");
		const bannerStart = over(blue, hex("#1c1c1e"), 0.16);
		const bannerMid = hex("#1c1c1e");
		const muted = hex("#a1a1a6");
		const faint = hex("#b5b5ba");
		const blueInk = mix(blue, hex("#ffffff"), 0.68);

		for (const bg of [bannerStart, bannerMid]) {
			expect(contrast(muted, bg)).toBeGreaterThanOrEqual(4.5);
			expect(contrast(faint, bg)).toBeGreaterThanOrEqual(4.5);
		}
		expect(contrast(blueInk, over(blue, bannerStart, 0.16))).toBeGreaterThanOrEqual(4.5);
		expect(contrast(blueInk, hex("#1f3044"))).toBeGreaterThanOrEqual(4.5);

		for (const t of [0.62, 0.68]) {
			expect(contrast(hex("#ffffff"), mix(blue, hex("#000000"), t))).toBeGreaterThanOrEqual(4.5);
		}
	});
});
