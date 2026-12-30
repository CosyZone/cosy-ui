import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const pkgDir = path.resolve(import.meta.dirname, "..");

describe("skeleton-bar.css export contract", () => {
	it("is exported and included in published files", () => {
		const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, "package.json"), "utf8"));
		expect(pkg.exports["./skeleton-bar.css"]).toBe("./skeleton-bar.css");
		expect(pkg.files).toContain("skeleton-bar.css");
	});

	it("matches SkeletonBar.astro global styles so standalone CSS never drifts", () => {
		const css = fs.readFileSync(path.join(pkgDir, "skeleton-bar.css"), "utf8");
		const astro = fs.readFileSync(path.join(pkgDir, "src/SkeletonBar.astro"), "utf8");
		const styleMatch = astro.match(/<style is:global>([\s\S]*?)<\/style>/);
		expect(styleMatch).not.toBeNull();
		const normalize = (s: string) => s.replace(/\s+/g, " ").trim();
		expect(normalize(css)).toContain(normalize(styleMatch![1]));
	});

	it("exposes theme-safe token overrides with original defaults", () => {
		const css = fs.readFileSync(path.join(pkgDir, "skeleton-bar.css"), "utf8");
		expect(css).toContain("var(--cosy-skeleton-bar-radius, var(--radius-box, var(--radius-field, 0.375rem)))");
		expect(css).toContain("var(--cosy-skeleton-bar-bg, var(--color-base-300))");
		expect(css).toContain("var(--cosy-skeleton-bar-highlight, var(--color-base-100))");
	});
});
