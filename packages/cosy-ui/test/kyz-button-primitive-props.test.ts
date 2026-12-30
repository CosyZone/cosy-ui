import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import ButtonWithCss from "../src/Button.astro?container";
import TextWithCss from "../src/Text.astro?container";
import TextareaWithCss from "../src/Textarea.astro?container";
import ContainerWithCss from "../src/Container.astro?container";

describe("kyz primitive prop and CSS token contracts", () => {
	it("Button forwards style custom properties and class onto root <button>", async () => {
		const container = await AstroContainer.create();
		const style = "--cosy-btn-bg: #0071e3; --cosy-btn-hover-bg: #0077ed; --cosy-btn-radius: 999px";
		const html = await container.renderComponent(ButtonWithCss, {
			props: { variant: "primary", size: "lg", style, class: "my-wrapper-hook" },
			slots: { default: "提交" },
		});
		expect(html).toMatch(/<button[^>]*class="[^"]*cosy-btn[^"]*cosy-btn--primary[^"]*cosy-btn--lg[^"]*my-wrapper-hook[^"]*"/);
		expect(html).toMatch(new RegExp(`<button[^>]*style="${style.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
	});

	it("Button forwards style onto root <a> when href is set and keeps variant classes", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(ButtonWithCss, {
			props: { href: "https://example.com", variant: "outline", style: "--cosy-btn-color: #fff" },
		});
		expect(html).toMatch(/<a[^>]*href="https:\/\/example.com"/);
		expect(html).toContain("cosy-btn--outline");
		expect(html).toMatch(/<a[^>]*style="--cosy-btn-color: #fff"/);
	});

	it("Button stylesheet exposes --cosy-btn-* var() hooks for base, hover, active and focus states", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(ButtonWithCss, { props: {} });
		for (const token of [
			"--cosy-btn-bg",
			"--cosy-btn-color",
			"--cosy-btn-border",
			"--cosy-btn-border-width",
			"--cosy-btn-radius",
			"--cosy-btn-shadow",
			"--cosy-btn-height",
			"--cosy-btn-padding",
			"--cosy-btn-padding-inline",
			"--cosy-btn-font-size",
			"--cosy-btn-font-weight",
			"--cosy-btn-width",
			"--cosy-btn-hover-bg",
			"--cosy-btn-hover-color",
			"--cosy-btn-hover-border",
			"--cosy-btn-hover-filter",
			"--cosy-btn-active-bg",
			"--cosy-btn-focus-outline",
		]) {
			expect(html).toContain(`var(${token}`);
		}
		expect(html).toContain(".cosy-btn:hover");
		expect(html).toContain(".cosy-btn:active");
		expect(html).toContain(".cosy-btn:focus-visible");
	});

	it("Text supports leading line-height prop merged with style", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(TextWithCss, {
			props: { as: "p", size: "xs", leading: 1.6, style: "margin: 0" },
		});
		expect(html).toContain("cosy-text--xs");
		expect(html).toContain("line-height: 1.6;");
		expect(html).toContain("margin: 0");
	});

	it("Textarea supports flex and style props on root textarea", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(TextareaWithCss, {
			props: { flex: "1 1 auto", style: "min-height: 16rem", rows: 5 },
		});
		expect(html).toMatch(/<textarea[^>]*style="flex: 1 1 auto; min-height: 16rem"/);
		expect(html).toContain('rows="5"');
	});

	it("Container merges user style with generated background vars", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(ContainerWithCss, {
			props: { background: "primary/10", style: "--cosy-container-p: 0" },
		});
		expect(html).toMatch(/<section[^>]*style="[^"]*--cosy-container-bg: color-mix/);
		expect(html).toMatch(/<section[^>]*style="[^"]*--cosy-container-p: 0"/);
	});
});
