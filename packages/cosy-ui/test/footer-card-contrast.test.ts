import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const pkgDir = path.resolve(import.meta.dirname, "..");

function read(rel: string): string {
	return fs.readFileSync(path.join(pkgDir, rel), "utf8");
}

describe("FooterBottom and ArtListCard small-text contrast", () => {
	it("FooterBottom uses 72% base-content ink without muted opacity compounding", () => {
		const src = read("src/FooterBottom.astro");
		expect(src).not.toContain("var(--color-base-content) 55%, transparent");
		expect(src.split("var(--color-base-content) 72%, transparent").length - 1).toBe(3);
		expect(src).toContain(".site-footer__bottom .cosy-text--sm,\n.site-footer__bottom .cosy-link {\n\tfont-size: inherit;\n\topacity: 1;\n}");
	});

	it("ArtListCard meta text uses AA muted ink in light mode", () => {
		const src = read("src/ArtListCard.astro");
		expect(src).toContain(".cosy-alc-meta {\n\t\tmargin: 0.2rem 0 0;\n\t\tcolor: #6e6e73;");
	});
});
