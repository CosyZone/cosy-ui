import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const pkgDir = path.resolve(import.meta.dirname, "..");

describe("exam-paper-rich.css export contract", () => {
	it("is exported and included in published files", () => {
		const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, "package.json"), "utf8"));
		expect(pkg.exports["./exam-paper-rich.css"]).toBe("./exam-paper-rich.css");
		expect(pkg.files).toContain("exam-paper-rich.css");
	});

	it("uses isolated exam-paper-rich namespace without legacy prefixes", () => {
		const css = fs.readFileSync(path.join(pkgDir, "exam-paper-rich.css"), "utf8");
		expect(css).toContain(".exam-paper-rich,");
		expect(css).toContain(".exam-paper-rich-sticky-actions");
		expect(css).toContain("--cosy-paper-rich-");
		expect(css).not.toContain("--kui-");
		expect(css).not.toContain("kui-hero-exam");
		expect(css).not.toContain("--gkp-");
		expect(css).not.toContain("cetp");
		expect(css).not.toContain("ruankaop");
		expect(css).not.toMatch(/\.gkp(?![A-Za-z0-9_])/);
		expect(css).not.toMatch(/\.gk(?![A-Za-z0-9_])/);
	});
});
