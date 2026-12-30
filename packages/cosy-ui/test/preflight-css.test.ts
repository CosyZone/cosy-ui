import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const pkgDir = path.resolve(import.meta.dirname, "..");

describe("preflight.css export contract", () => {
	it("is exported and published via files whitelist", () => {
		const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, "package.json"), "utf8"));
		expect(pkg.exports["./preflight.css"]).toBe("./preflight.css");
		expect(pkg.files).toContain("preflight.css");
	});

	it("contains pure reset rules without theme palette or layer wrapper", () => {
		const css = fs.readFileSync(path.join(pkgDir, "preflight.css"), "utf8");
		expect(css).toContain("box-sizing: border-box");
		expect(css).toContain("--cosy-font-sans");
		expect(css).toContain("--cosy-font-mono");
		expect(css).toContain("h1,");
		expect(css).toContain("font-size: inherit");
		expect(css).not.toContain("@layer");
		expect(css).not.toContain("--color-base-");
		expect(css).not.toContain("data-theme=");
		expect(css).not.toContain("page-scroll-lock");
		expect(css).not.toContain("--kui-");
	});
});
