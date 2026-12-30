import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const pkgDir = path.resolve(import.meta.dirname, "..");

describe("typography.css export contract", () => {
	it("is exported via package.json exports and matches Text/Icon class values", () => {
		const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, "package.json"), "utf8"));
		expect(pkg.exports["./typography.css"]).toBe("./typography.css");
		expect(pkg.files).toContain("typography.css");

		const css = fs.readFileSync(path.join(pkgDir, "typography.css"), "utf8");
		const text = fs.readFileSync(path.join(pkgDir, "src/Text.astro"), "utf8");
		const icon = fs.readFileSync(path.join(pkgDir, "src/Icon.astro"), "utf8");

		for (const cls of [
			"cosy-text--xs",
			"cosy-text--sm",
			"cosy-text--md",
			"cosy-text--lg",
			"cosy-text--weight-medium",
			"cosy-text--weight-semibold",
		]) {
			expect(css).toContain(`.${cls}`);
			expect(text).toContain(`.${cls}`);
		}
		for (const cls of ["cosy-icon--sm", "cosy-icon--md", "cosy-icon--primary", "cosy-icon--success"]) {
			expect(css).toContain(`.${cls}`);
			expect(icon).toContain(`.${cls}`);
		}
		expect(css).not.toContain(".cosy-text--muted");
		expect(css).not.toContain("kui-");
	});
});
