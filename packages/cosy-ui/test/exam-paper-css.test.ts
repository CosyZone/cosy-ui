import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const pkgDir = path.resolve(import.meta.dirname, "..");

describe("exam-paper.css export contract", () => {
	it("is exported and included in published files", () => {
		const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, "package.json"), "utf8"));
		expect(pkg.exports["./exam-paper.css"]).toBe("./exam-paper.css");
		expect(pkg.files).toContain("exam-paper.css");
	});

	it("uses unified exam-paper namespace without per-exam prefixes or legacy tokens", () => {
		const css = fs.readFileSync(path.join(pkgDir, "exam-paper.css"), "utf8");
		expect(css).toContain(".exam-paper");
		expect(css).toContain(".exam-paper-sticky-actions");
		expect(css).toContain("--cosy-paper-");
		expect(css).not.toContain("cetp");
		expect(css).not.toContain("jiaozp");
		expect(css).not.toContain("ruankaop");
		expect(css).not.toContain("--cet-");
		expect(css).not.toContain("--jiaoz-");
		expect(css).not.toContain("--ruankao-");
		expect(css).not.toContain("--kui-");
		expect(css).not.toContain("kui-hero-exam");
	});

	it("clamps answer overview grid to two visual rows while keeping items in DOM", () => {
		const css = fs.readFileSync(path.join(pkgDir, "exam-paper.css"), "utf8");
		const block = css.match(/\.exam-paper-answer-grid\s*\{[^}]*\}/)?.[0] ?? "";
		expect(block).toContain("grid-auto-rows: 2.475rem");
		expect(block).toContain("max-height: calc(2 * 2.475rem + 0.5rem)");
		expect(block).toContain("overflow: hidden");
	});

	it("covers shared overview badge, answer preview chips and content link rules", () => {
		const css = fs.readFileSync(path.join(pkgDir, "exam-paper.css"), "utf8");
		for (const sel of [
			".exam-paper-overview-badge",
			".exam-paper-answer-grid",
			".exam-paper-answer-chip",
			".exam-paper-answer-chip__no",
			".exam-paper-answer-chip__final",
			".exam-paper-content a:not([data-variant])",
			"--cosy-block-margin-block: 0.85rem",
		]) {
			expect(css).toContain(sel);
		}
	});
});
