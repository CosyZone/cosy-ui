import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const readPkg = (rel: string) =>
	readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");

describe("Responsive layout and mobile drawer contracts", () => {
	it("exports pre-generated utilities.css and ships classes used by formula info button", () => {
		const pkg = JSON.parse(readPkg("package.json")) as {
			exports: Record<string, string>;
		};
		const exportPath = pkg.exports["./utilities.css"];
		expect(exportPath).toBe("./internal/styles/native/utilities.css");
		const utilities = readPkg(exportPath.replace(/^\.\//, ""));
		for (const cls of [
			".cosy\\:w-8",
			".cosy\\:h-8",
			".cosy\\:p-0",
			".cosy\\:top-10",
			".cosy\\:w-4",
			".cosy\\:h-4",
		]) {
			expect(utilities).toContain(cls);
		}

		const mathSrc = readPkg("src/MathFormula.astro");
		expect(mathSrc).toContain("cosy:w-8 cosy:h-8 cosy:p-0");
		expect(mathSrc).toContain("cosy:top-10");
		expect(mathSrc).toContain("cosy:w-4 cosy:h-4");
		expect(mathSrc).not.toContain("cosy:w-7");
	});

	it("keeps MDX tables horizontally scrollable with column-count min-width guards", () => {
		const css = readPkg("table.css");
		expect(css).toMatch(/\.cosy-mdx-table\s*\{[^}]*overflow-x:\s*auto/);
		expect(css).toMatch(/\.cosy-mdx-table\s*\{[^}]*min-width:\s*0/);
		expect(css).toMatch(
			/\.cosy-mdx-table \.cosy-mdx-table__table\s*\{\s*min-width:\s*26rem/,
		);
		expect(css).toContain(":has(tr > :nth-child(3))");
		expect(css).toContain(":has(tr > :nth-child(5))");
		expect(css).toContain(":has(tr > :nth-child(7))");
	});

	it("guards rich-text exam option/step grids and tables against narrow overflow", () => {
		const css = readPkg("exam-paper-rich.css");
		expect(css).toContain("ul.kp-list");
		expect(css).toContain("grid-template-columns: minmax(0, 1fr)");
		expect(css).toMatch(/table\.kp-table\s*\{\s*min-width:\s*28rem/);
		expect(css).toContain(":has(tr > :nth-child(4))");
	});

	it("binds global modal listeners from SidebarMobile itself and supports site-sidebar-dialog", () => {
		const sidebarSrc = readPkg("src/SidebarMobile.astro");
		expect(sidebarSrc).toContain(
			"import { ensureGlobalModalListeners } from '../internal/modal.ts'",
		);
		expect(sidebarSrc).toContain("ensureGlobalModalListeners();");

		const modalSrc = readPkg("internal/modal.ts");
		expect(modalSrc).toContain(
			"dialog.cosy-modal[open], dialog.site-sidebar-dialog[open]",
		);
		expect(modalSrc).toContain('classList.contains("site-sidebar-dialog")');
		expect(modalSrc).toContain('target.dataset.closeOnBackdrop !== "false"');
	});

	it("clamps dropdown and breadcrumb menus into viewport with scrollable overflow", () => {
		const ddCss = readPkg("dropdown.css");
		expect(ddCss).toContain("var(--cosy-dropdown-shift-x, 0px)");
		expect(ddCss).toContain("var(--cosy-dropdown-menu-max-height,");
		expect(ddCss).toContain("overflow-y: auto");

		const ddSrc = readPkg("src/Dropdown.astro");
		expect(ddSrc).toContain("--cosy-dropdown-shift-x");
		expect(ddSrc).toContain("--cosy-dropdown-menu-max-height");

		const bcSrc = readPkg("src/BreadcrumbBar.astro");
		expect(bcSrc).toContain("--cosy-breadcrumb-shift-x");
		expect(bcSrc).toContain("grid-template-columns: minmax(0, 1fr)");
	});
});
