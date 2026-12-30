import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import ButtonWithCss from "../src/Button.astro?container";

describe("Button parameterized appearance props", () => {
	it("serializes appearance props to --cosy-btn-* tokens and neutralizes default hover effects", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(ButtonWithCss, {
			props: {
				variant: "primary",
				bg: "#0d9488",
				color: "#fff",
				border: "#0f766e",
				borderWidth: 2,
				radius: 999,
				padding: "0.25rem 0.75rem",
				paddingInline: "0.75rem",
				fontSize: 13,
				fontWeight: 600,
				gap: 4,
				justifyContent: "flex-start",
				whiteSpace: "normal",
				hoverBg: "#0b7c72",
				selectedBg: "#ccfbf1",
			},
			slots: { default: "开始" },
		});
		expect(html).toContain("--cosy-btn-bg: #0d9488;");
		expect(html).toContain("--cosy-btn-color: #fff;");
		expect(html).toContain("--cosy-btn-border: #0f766e;");
		expect(html).toContain("--cosy-btn-border-width: 2px;");
		expect(html).toContain("--cosy-btn-radius: 999px;");
		expect(html).toContain("--cosy-btn-padding: 0.25rem 0.75rem;");
		expect(html).toContain("--cosy-btn-padding-inline: 0.75rem;");
		expect(html).toContain("--cosy-btn-font-size: 13px;");
		expect(html).toContain("--cosy-btn-gap: 4px;");
		expect(html).toContain("--cosy-btn-justify-content: flex-start;");
		expect(html).toContain("--cosy-btn-white-space: normal;");
		expect(html).toContain("--cosy-btn-hover-bg: #0b7c72;");
		expect(html).toContain("--cosy-btn-hover-color: var(--cosy-btn-color);");
		expect(html).toContain("--cosy-btn-hover-border: var(--cosy-btn-border);");
		expect(html).toContain("--cosy-btn-hover-filter: none;");
		expect(html).toContain("--cosy-btn-selected-bg: #ccfbf1;");
	});

	it("supports selected state, semantic variants and pill shape", async () => {
		const container = await AstroContainer.create();
		const selected = await container.renderComponent(ButtonWithCss, {
			props: { variant: "chip", shape: "pill", selected: true },
			slots: { default: "标签" },
		});
		expect(selected).toMatch(/cosy-btn--chip/);
		expect(selected).toMatch(/cosy-btn--pill/);
		expect(selected).toMatch(/cosy-btn--selected/);
		expect(selected).toMatch(/aria-pressed="true"/);

		const deck = await container.renderComponent(ButtonWithCss, {
			props: { variant: "deck", selected: false },
			slots: { default: "A" },
		});
		const deckButton = deck.match(/<button[\s\S]*?>/)?.[0] ?? "";
		expect(deckButton).toMatch(/cosy-btn--deck/);
		expect(deckButton).toMatch(/aria-pressed="false"/);
		expect(deckButton).not.toMatch(/cosy-btn--selected/);

		const surface = await container.renderComponent(ButtonWithCss, {
			props: { variant: "surface" },
			slots: { default: "上一页" },
		});
		expect(surface).toMatch(/cosy-btn--surface/);
	});

	it("merges generated token style with user style and keeps anchor attributes", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(ButtonWithCss, {
			props: {
				href: "https://example.com/file.pdf",
				download: "file.pdf",
				rel: "noopener",
				variant: "ghost",
				bg: "transparent",
				style: "--cosy-btn-radius: 0",
			},
			slots: { default: "下载" },
		});
		expect(html).toMatch(/<a[^>]*download="file.pdf"/);
		expect(html).toMatch(/<a[^>]*rel="noopener"/);
		expect(html).toContain("--cosy-btn-bg: transparent;");
		expect(html).toContain("--cosy-btn-radius: 0");
		expect(html).toMatch(/style="[^"]*--cosy-btn-bg: transparent;[^"]*--cosy-btn-radius: 0"/);
	});

	it("stylesheet exposes new tokens, semantic variants and state selectors", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(ButtonWithCss, { props: {} });
		for (const needle of [
			".cosy-btn--surface",
			".cosy-btn--chip",
			".cosy-btn--deck",
			".cosy-btn--pill",
			"--cosy-btn-min-height",
			"--cosy-btn-max-width",
			"--cosy-btn-gap",
			"--cosy-btn-font-family",
			"--cosy-btn-white-space",
			"--cosy-btn-selected-bg",
			"--cosy-btn-correct-bg",
			"--cosy-btn-incorrect-bg",
			"--cosy-btn-dark-bg",
			"--cosy-btn-dark-selected-bg",
			'[aria-pressed="true"]',
			'[data-state="correct"]',
			'prefers-reduced-motion: reduce',
		]) {
			expect(html).toContain(needle);
		}
	});
});
