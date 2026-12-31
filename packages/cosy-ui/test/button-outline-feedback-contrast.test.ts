import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const src = fs.readFileSync(path.resolve(import.meta.dirname, "../src/Button.astro"), "utf8");

function blockOfExact(header: string): string {
	const idx = src.indexOf(header);
	expect(idx, `missing block header ${header}`).toBeGreaterThanOrEqual(0);
	const open = src.indexOf("{", idx);
	const close = src.indexOf("}", open);
	return src.slice(open + 1, close);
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

function hex(h: string): number[] {
	return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
}
function mix(a: number[], b: number[], p: number): number[] {
	const t = p / 100;
	return a.map((v, i) => v * t + b[i] * (1 - t));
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

describe("Button outline & graded feedback contrast", () => {
	it("outline variant uses private primary-ink defaults without undefined --cosy-btn-tone or stray color overrides", () => {
		const outline = blockOfExact("    .cosy-btn--outline {");
		expect(outline).not.toContain("var(--cosy-btn-tone)");
		expect(outline).not.toMatch(/^\s*color:/m);
		expect(outline).toContain("--_cosy-btn-color: var(--cosy-btn-tone, var(--_cosy-btn-primary-ink));");
		expect(outline).toContain("--_cosy-btn-border: var(--cosy-btn-tone, var(--_cosy-btn-primary-ink));");
		expect(outline).toContain("--_cosy-btn-hover-color: var(--cosy-btn-tone, var(--_cosy-btn-primary-ink));");
	});

	it("selected-state background fallbacks never reference undefined --cosy-btn-tone without _cosy-btn-tone fallback", () => {
		expect(src).not.toContain("color-mix(in srgb, var(--cosy-btn-tone) 12%,");
		const matches = src.match(/color-mix\(in srgb, var\(--cosy-btn-tone, var\(--_cosy-btn-tone\)\) 12%,/g) || [];
		expect(matches.length).toBe(5);
	});

	it("graded states use AA soft-surface defaults and keep disabled feedback opacity at 1 while preserving public prop overrides", () => {
		const cLight = blockOfExact('    .cosy-btn:is(.is-correct, [data-state="correct"]) {');
		expect(cLight).toContain("background: var(--cosy-btn-correct-bg, color-mix(in srgb, var(--color-success, #16a34a) 14%, var(--cosy-btn-base-100)));");
		expect(cLight).toContain("color: var(--cosy-btn-correct-color, #14532d);");
		const iLight = blockOfExact('    .cosy-btn:is(.is-incorrect, [data-state="incorrect"]) {');
		expect(iLight).toContain("background: var(--cosy-btn-incorrect-bg, color-mix(in srgb, var(--color-error, #dc2626) 12%, var(--cosy-btn-base-100)));");
		expect(iLight).toContain("color: var(--cosy-btn-incorrect-color, #991b1b);");
		expect(src).toContain(".cosy-btn:is(.is-correct, .is-incorrect, [data-state=\"correct\"], [data-state=\"incorrect\"]):disabled");
		expect(src).toContain("opacity: var(--cosy-btn-feedback-disabled-opacity, 1);");
	});

	const corporate = {
		base100: hex("#ffffff"),
		ink: hex("#0069a8"),
		succ: oklchToSrgb(62, 0.194, 149.214),
		err: oklchToSrgb(70, 0.191, 22.216),
	};
	const business = {
		base100: oklchToSrgb(24.353, 0, 0),
		ink: oklchToSrgb(78, 0.083, 245),
		succ: oklchToSrgb(70.226, 0.094, 156.596),
		err: oklchToSrgb(51.61, 0.146, 29.674),
	};
	const cupcake = {
		base100: oklchToSrgb(97.788, 0.004, 56.375),
		ink: oklchToSrgb(43, 0.078, 188.216),
		succ: hex("#16a34a"),
		err: hex("#dc2626"),
	};

	for (const [name, t] of [["corporate", corporate], ["cupcake", cupcake]] as const) {
		it(`${name}: outline rest/hover/active and light correct/incorrect defaults all pass 4.5`, () => {
			const pairs: Array<[string, number]> = [
				["outline rest", cr(t.ink, t.base100)],
				["outline hover (10% ink)", cr(t.ink, mix(t.ink, t.base100, 10))],
				["outline active (16% ink)", cr(t.ink, mix(t.ink, t.base100, 16))],
				["correct rest", cr(hex("#14532d"), mix(t.succ, t.base100, 14))],
				["correct hover", cr(hex("#14532d"), mix(t.succ, t.base100, 18))],
				["incorrect rest", cr(hex("#991b1b"), mix(t.err, t.base100, 12))],
				["incorrect hover", cr(hex("#991b1b"), mix(t.err, t.base100, 16))],
			];
			for (const [label, ratio] of pairs) {
				expect(ratio, `${name} ${label} = ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(4.5);
			}
		});
	}

	it("business dark: outline rest/hover/active and dark correct/incorrect defaults all pass 4.5", () => {
		const t = business;
		const pairs: Array<[string, number]> = [
			["outline rest", cr(t.ink, t.base100)],
			["outline hover", cr(t.ink, mix(t.ink, t.base100, 10))],
			["outline active", cr(t.ink, mix(t.ink, t.base100, 16))],
			["correct rest", cr(hex("#86efac"), mix(t.succ, t.base100, 20))],
			["correct hover", cr(hex("#86efac"), mix(t.succ, t.base100, 26))],
			["incorrect rest", cr(hex("#fca5a5"), mix(t.err, t.base100, 22))],
			["incorrect hover", cr(hex("#fca5a5"), mix(t.err, t.base100, 28))],
		];
		for (const [label, ratio] of pairs) {
			expect(ratio, `business ${label} = ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(4.5);
		}
	});
});
