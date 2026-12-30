import { readFileSync } from "node:fs";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import ModalWithCss from "../src/Modal.astro?container";
import {
	MODAL_GLOW_GRADIENT,
	buildModalAppearanceStyle,
	buildModalAppearanceTokens,
	modalDialogClasses,
} from "../internal/utils/modal-appearance.ts";
import {
	ensureGlobalModalListeners,
	openModal,
} from "../internal/modal.ts";

describe("Modal appearance tokens", () => {
	it("serializes card appearance props into --cosy-modal-* tokens and presets", () => {
		const tokens = buildModalAppearanceTokens(
			{
				width: 400,
				maxHeight: "calc(100dvh - 2rem)",
				titleSize: 21,
				kickerTracking: "0.2em",
				panelRadius: 14,
			},
			{ variant: "card", size: "lg", glow: false },
		);
		expect(tokens["--cosy-modal-max-height"]).toBe("calc(100dvh - 2rem)");
		expect(tokens["--cosy-modal-title-size"]).toBe("21px");
		expect(tokens["--cosy-modal-kicker-tracking"]).toBe("0.2em");
		expect(tokens["--cosy-modal-panel-radius"]).toBe("14px");
		expect(tokens["--cosy-modal-bg-image"]).toBe("none");
		expect(tokens["--cosy-modal-width"]).toBe("400px");
	});

	it("uses size preset width when width is omitted and glow gradient for card", () => {
		const tokens = buildModalAppearanceTokens(
			{},
			{ variant: "card", size: "sm" },
		);
		expect(tokens["--cosy-modal-width"]).toBe("25rem");
		expect(tokens["--cosy-modal-bg-image"]).toBe(MODAL_GLOW_GRADIENT);

		const explicit = buildModalAppearanceTokens(
			{ bgImage: "linear-gradient(#111, #222)" },
			{ variant: "card", size: "sm", glow: true },
		);
		expect(explicit["--cosy-modal-bg-image"]).toBe(
			"linear-gradient(#111, #222)",
		);

		const glowOffExplicit = buildModalAppearanceTokens(
			{ bgImage: "linear-gradient(#16233e, #0b1324)" },
			{ variant: "card", glow: false },
		);
		expect(glowOffExplicit["--cosy-modal-bg-image"]).toBe(
			"linear-gradient(#16233e, #0b1324)",
		);
	});

	it("builds style strings and dialog class lists consistently", () => {
		const style = buildModalAppearanceStyle(
			{ width: 320 },
			"margin-top: 4px;",
			{ variant: "default" },
		);
		expect(style).toContain("--cosy-modal-width: 320px;");
		expect(style).toContain("margin-top: 4px;");
		expect(
			modalDialogClasses({ variant: "card", mobileSheet: false }),
		).toBe("cosy-modal cosy-modal--card");
		expect(modalDialogClasses({ variant: "card" })).toBe(
			"cosy-modal cosy-modal--card cosy-modal--sheet",
		);
	});

	it("exposes imperative openModal and global listener bootstrap functions", () => {
		expect(typeof openModal).toBe("function");
		expect(typeof ensureGlobalModalListeners).toBe("function");
	});
});

describe("Modal SSR rendering", () => {
	it("renders legacy default variant structure without appearance props on dialog", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(ModalWithCss, {
			props: {
				id: "mobile-nav",
				title: "导航菜单",
				titleSize: 20,
				bg: "#fafafa",
			},
			slots: {
				default: "<p>Nav body</p>",
			},
		});
		expect(html).toMatch(
			/<dialog[^>]*id="mobile-nav"[^>]*class="cosy-modal cosy-modal--default"/,
		);
		expect(html).toContain("cosy-modal__header");
		expect(html).toMatch(/<h4[^>]*class="cosy-modal__title"[^>]*>导航菜单<\/h4>/);
		expect(html).toContain('method="dialog"');
		expect(html).toContain("cosy-modal__content");
		expect(html).toContain("Nav body");
		expect(html).toContain("cosy-modal__actions");
		expect(html).toContain("--cosy-modal-title-size: 20px;");
		expect(html).not.toMatch(/\stitleSize=/);
		expect(html).not.toMatch(/\sbg=/);
		expect(html).not.toContain('data-close-on-backdrop="true"');
	});

	it("renders card variant with auto aria wiring, close attrs, hero and stack actions", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(ModalWithCss, {
			props: {
				id: "verify-gate",
				variant: "card",
				size: "md",
				glow: true,
				kicker: "验证邮箱",
				icon: "<svg data-icon='mail'></svg>",
				title: "请先验证邮箱",
				description: "验证后即可下载",
				actionsLayout: "stack",
				closeLabel: "关闭弹窗",
				closeAttrs: { "data-kui-test-close": "yes" },
				"data-kui-verify-gate": "",
				titleColor: "#123456",
			},
			slots: {
				default: "<div class='body'>Body</div>",
				actions: "<button type='button' class='cosy-btn'>去验证</button>",
			},
		});
		expect(html).toContain("cosy-modal cosy-modal--card cosy-modal--sheet");
		expect(html).toContain('aria-modal="true"');
		expect(html).toContain('data-close-on-backdrop="true"');
		expect(html).toContain('data-kui-verify-gate');
		expect(html).toContain('aria-labelledby="verify-gate-title"');
		expect(html).toContain('aria-describedby="verify-gate-desc"');
		expect(html).toContain('id="verify-gate-title"');
		expect(html).toContain('id="verify-gate-desc"');
		expect(html).toContain("cosy-modal__icon");
		expect(html).toContain("data-icon='mail'");
		expect(html).toContain("cosy-modal__kicker");
		expect(html).toContain("data-modal-close");
		expect(html).toContain('data-kui-test-close="yes"');
		expect(html).toContain('aria-label="关闭弹窗"');
		expect(html).toContain("cosy-modal__actions cosy-modal__actions--stack");
		expect(html).toContain("--cosy-modal-title-color: #123456;");
		expect(html).toContain(MODAL_GLOW_GRADIENT.slice(0, 20));
		expect(html).not.toMatch(/\skicker="/);
		expect(html).not.toMatch(/\scloseAttrs=/);
	});

	it("escapes untrusted title/kicker/description strings", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(ModalWithCss, {
			props: {
				id: "xss",
				variant: "card",
				title: '<img src=x onerror="alert(1)">',
				kicker: "<b>k</b>",
				description: "<script>alert(2)</script>",
			},
		});
		expect(html).not.toContain("<img src=x");
		expect(html).not.toContain("<b>k</b>");
		expect(html).not.toContain("<script>alert(2)");
		expect(html).toContain("&lt;img");
	});

	it("supports custom hero slot and hides description element when description empty", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(ModalWithCss, {
			props: {
				variant: "card",
				description: "",
				title: "标题",
			},
			slots: {
				hero: '<div class="custom-hero">Hero</div>',
			},
		});
		expect(html).toContain("custom-hero");
		expect(html.slice(html.indexOf("<dialog"))).not.toContain("cosy-modal__description");
	});
});

describe("Modal stylesheet contracts", () => {
	it("anchors mobile bottom sheet to viewport bottom without auto bottom margin", () => {
		const css = readFileSync(
			new URL("../internal/styles/modal.css", import.meta.url),
			"utf8",
		);
		const mobile = css.slice(css.indexOf("@media (max-width: 560px)"));
		expect(mobile).toMatch(
			/\.cosy-modal--sheet \.cosy-modal__box\s*\{[^}]*margin:\s*auto auto 0;/,
		);
	});

	it("bundles modal.css as side effect in imperative modal module", () => {
		const source = readFileSync(
			new URL("../internal/modal.ts", import.meta.url),
			"utf8",
		);
		expect(source).toContain('import "./styles/modal.css"');
	});
});
