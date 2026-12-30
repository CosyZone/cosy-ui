import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const pkgDir = path.resolve(import.meta.dirname, "..");

describe("auth.css export contract", () => {
	it("is exported and included in published files", () => {
		const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, "package.json"), "utf8"));
		expect(pkg.exports["./auth.css"]).toBe("./auth.css");
		expect(pkg.files).toContain("auth.css");
	});

	it("bundles the auth palette and form primitives scoped to auth shells", () => {
		const css = fs.readFileSync(path.join(pkgDir, "auth.css"), "utf8");
		expect(css).toContain(".auth-shell");
		expect(css).toContain(".auth-error-page");
		expect(css).toContain(".auth-input");
		expect(css).toContain(".auth-submit");
		expect(css).toContain(".verify-email .cosy-spinner");
		expect(css).toContain("--auth-surface");
		expect(css).not.toContain("--kui-");
		expect(css).not.toContain("kui-spinner");
		expect(css).not.toContain("url(");
	});
});
