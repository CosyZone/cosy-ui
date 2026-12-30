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
});
