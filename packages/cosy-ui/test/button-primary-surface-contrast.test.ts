import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const src = fs.readFileSync(path.resolve(import.meta.dirname, "../src/Button.astro"), "utf8");

function blockOf(selector: string): string {
	const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
	const m = src.match(new RegExp(`${escaped}\\s*\\{([^}]+)\\}`));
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

function mixSrgb(a: number[], b: number[], p: number): number[] {
	const t = p / 100;
	return [0, 1, 2].map((i) => a[i] * t + b[i] * (1 - t));
}
function brightness(rgb: number[], f: number): number[] {
	return rgb.map((v) => Math.max(0, Math.min(255, v * f)));
}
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

describe("Button primary / link / surface contrast wiring", () => {
	it("defines shared solid and ink private tokens with theme solid/ink priority and adaptive fallbacks", () => {
		const base = blockOf(".cosy-btn");
		expect(base).toContain("--_cosy-btn-primary-solid: var(--color-primary-solid, var(--cosy-btn-primary));");
		expect(base).toContain(
			"--_cosy-btn-primary-ink: var(--color-primary-ink, color-mix(in srgb, var(--cosy-btn-primary) 80%, var(--cosy-btn-base-content)));",
		);
	});

	it("routes primary solid surface/border and link text to AA tokens", () => {
		const primary = blockOf(".cosy-btn--primary");
		expect(primary).toContain("--_cosy-btn-bg: var(--_cosy-btn-primary-solid);");
		expect(primary).toContain("--_cosy-btn-border: var(--_cosy-btn-primary-solid);");
		expect(primary).toContain("--_cosy-btn-color: var(--color-primary-content, #fff);");
		expect(blockOf(".cosy-btn--link")).toContain("--_cosy-btn-color: var(--_cosy-btn-primary-ink);");
	});

	it("surface declares complete selected-state tokens and AA hover ink without undefined --cosy-btn-tone", () => {
		const surface = blockOf(".cosy-btn--surface");
		expect(surface).toContain("--cosy-btn-tone: var(--_cosy-btn-primary-solid);");
		expect(surface).toContain("--cosy-btn-hover-color: var(--_cosy-btn-primary-ink);");
		for (const token of [
			"--cosy-btn-selected-bg",
			"--cosy-btn-selected-color",
			"--cosy-btn-selected-border",
			"--cosy-btn-selected-hover-bg",
			"--cosy-btn-selected-hover-color",
			"--cosy-btn-selected-hover-border",
		]) {
			expect(surface).toContain(`${token}:`);
		}
		// selected :active rules fall back to selected-hover-* tokens so omission of explicit selected-active tokens stays AA
		expect(src).toContain("var(--cosy-btn-selected-active-color, var(--cosy-btn-selected-hover-color");
		expect(src).toContain("var(--cosy-btn-selected-active-bg, var(--cosy-btn-selected-hover-bg");
		// dark selected :hover must honor selected-hover-* (no darkSelectedHover prop exists; dark-selected-* are rest-state overrides)
		expect(src).toContain("background: var(--cosy-btn-selected-hover-bg, var(--cosy-btn-selected-bg,");
		expect(src).not.toContain("var(--cosy-btn-dark-selected-bg, var(--cosy-btn-selected-hover-bg");
		expect(src).not.toContain("var(--cosy-btn-dark-selected-color, var(--cosy-btn-selected-hover-color");
	});
});

describe("Button token contrast math (WCAG AA 4.5:1 for normal text)", () => {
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
		it(`${name}: primary rest/hover, link, surface rest/hover/selected all pass 4.5`, () => {
			const t = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, parseColor(v)])) as Record<string, number[]>;
			const selBg = mixSrgb(t.primarySolid, t.base100, 12);
			const checks: Array<[string, number]> = [
				["primary rest", cr(t.primarySolid, t.primaryContent)],
				["primary hover brightness(0.92)", cr(brightness(t.primarySolid, 0.92), brightness(t.primaryContent, 0.92))],
				["link on base100", cr(t.primaryInk, t.base100)],
				["surface rest", cr(t.baseContent, t.base100)],
				["surface hover (ink on base200)", cr(t.primaryInk, t.base200)],
				["surface selected (ink on 12% solid over base100)", cr(t.primaryInk, selBg)],
				["surface selected hover", cr(t.primaryInk, selBg)],
			];
			for (const [label, ratio] of checks) {
				expect(ratio, `${name} ${label} = ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(4.5);
			}
		});
	}

	it("no-token light fallback keeps surface hover/selected AA via 80% primary + 20% base-content ink", () => {
		const primary = parseColor("#4b6bfb"), baseContent = parseColor("#1d1d1d");
		const base100 = parseColor("#ffffff"), base200 = parseColor("#e9e9e9");
		const ink = mixSrgb(primary, baseContent, 80);
		const selBg = mixSrgb(primary, base100, 12);
		expect(cr(ink, base100)).toBeGreaterThanOrEqual(4.5);
		expect(cr(ink, base200)).toBeGreaterThanOrEqual(4.5);
		expect(cr(ink, selBg)).toBeGreaterThanOrEqual(4.5);
	});
});
