import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import FieldWithCss from "../src/Field.astro?container";
import InputWithCss from "../src/Input.astro?container";
import SelectWithCss from "../src/Select.astro?container";
import TextareaWithCss from "../src/Textarea.astro?container";

describe("form parameterized appearance props", () => {
	it("serializes Input appearance props to --cosy-input-* tokens and keeps attributes", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(InputWithCss, {
			props: {
				id: "school-search",
				size: "sm",
				variant: "ghost",
				class: "univ-search-input",
				bg: "#fafafa",
				color: "var(--ink)",
				border: "var(--line-strong)",
				borderWidth: 1.5,
				radius: 12,
				width: 280,
				height: 42,
				padding: "0 38px 0 38px",
				fontSize: 14,
				fontFamily: "inherit",
				placeholderColor: "#9a9aa0",
				focusBorder: "var(--blue)",
				focusBg: "#ffffff",
				focusShadow: "0 0 0 4px rgba(0,113,227,.1)",
				focusOutline: "none",
				darkBg: "#2c2c2e",
				darkBorder: "rgba(255,255,255,.14)",
				darkColor: "#f5f5f7",
				style: "margin-top: 4px;",
				"data-role": "search",
			},
		});
		expect(html).toMatch(/class="cosy-input cosy-input--sm cosy-input--ghost univ-search-input"/);
		expect(html).toContain("--cosy-input-bg: #fafafa;");
		expect(html).toContain("--cosy-input-color: var(--ink);");
		expect(html).toContain("--cosy-input-border: var(--line-strong);");
		expect(html).toContain("--cosy-input-border-width: 1.5px;");
		expect(html).toContain("--cosy-input-radius: 12px;");
		expect(html).toContain("--cosy-input-width: 280px;");
		expect(html).toContain("--cosy-input-height: 42px;");
		expect(html).toContain("--cosy-input-padding: 0 38px 0 38px;");
		expect(html).toContain("--cosy-input-font-size: 14px;");
		expect(html).toContain("--cosy-input-font-family: inherit;");
		expect(html).toContain("--cosy-input-placeholder: #9a9aa0;");
		expect(html).toContain("--cosy-input-focus: var(--blue);");
		expect(html).toContain("--cosy-input-focus-bg: #ffffff;");
		expect(html).toContain("--cosy-input-focus-shadow: 0 0 0 4px rgba(0,113,227,.1);");
		expect(html).toContain("--cosy-input-dark-bg: #2c2c2e;");
		expect(html).toContain("--cosy-input-dark-border: rgba(255,255,255,.14);");
		expect(html).toContain("--cosy-input-dark-color: #f5f5f7;");
		expect(html).toContain("margin-top: 4px;");
		expect(html).toMatch(/id="school-search"/);
		expect(html).toMatch(/data-role="search"/);
		expect(html).not.toMatch(/\sfocusBorder="/);
	});

	it("serializes Select appearance props including custom background and appearance", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(SelectWithCss, {
			props: {
				id: "province-select",
				size: "md",
				variant: "ghost",
				appearance: "none",
				bg: '#fafafa url("data:image/svg+xml,%3Csvg%3E%3C/svg%3E") no-repeat right 10px center',
				border: "var(--line-strong)",
				radius: 12,
				height: 42,
				padding: "0 32px 0 13px",
				fontSize: 14,
				cursor: "pointer",
				focusBorder: "var(--blue)",
				disabledOpacity: 0.5,
			},
			slots: { default: '<option value="zj">浙江</option>' },
		});
		expect(html).toMatch(/class="cosy-select cosy-select--md cosy-select--ghost"/);
		expect(html).toContain("--cosy-select-appearance: none;");
		expect(html).toContain("--cosy-select-height: 42px;");
		expect(html).toContain("--cosy-select-padding: 0 32px 0 13px;");
		expect(html).toContain("--cosy-select-font-size: 14px;");
		expect(html).toContain("--cosy-select-cursor: pointer;");
		expect(html).toContain("--cosy-select-focus: var(--blue);");
		expect(html).toContain("--cosy-select-disabled-opacity: 0.5;");
		expect(html).toContain("no-repeat right 10px center");
		expect(html).toContain("<option");
		expect(html).not.toMatch(/\sappearance="none"/);
	});

	it("serializes Textarea appearance props and merges flex/style", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(TextareaWithCss, {
			props: {
				size: "md",
				value: "初始内容",
				flex: "1 1 auto",
				style: "min-height: 120px;",
				bg: "#f5f5f7",
				border: "var(--color-border)",
				radius: 8,
				minHeight: 80,
				padding: 12,
				resize: "none",
				placeholderColor: "#86868b",
				readonlyOpacity: 0.7,
			},
		});
		expect(html).toContain("--cosy-textarea-bg: #f5f5f7;");
		expect(html).toContain("--cosy-textarea-border: var(--color-border);");
		expect(html).toContain("--cosy-textarea-radius: 8px;");
		expect(html).toContain("--cosy-textarea-min-height: 80px;");
		expect(html).toContain("--cosy-textarea-padding: 12px;");
		expect(html).toContain("--cosy-textarea-resize: none;");
		expect(html).toContain("--cosy-textarea-placeholder: #86868b;");
		expect(html).toContain("--cosy-textarea-readonly-opacity: 0.7;");
		expect(html).toContain("flex: 1 1 auto;");
		expect(html).toContain("min-height: 120px;");
		expect(html).toContain("初始内容");
		expect(html).not.toMatch(/\sresize="none"/);
	});

	it("serializes Field appearance props and preserves label/hint/error behavior", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(FieldWithCss, {
			props: {
				label: "标题",
				required: true,
				for: "title-input",
				hint: "提示",
				gap: 8,
				labelColor: "#0f172a",
				labelFontSize: 12,
				labelFontWeight: 500,
				hintColor: "#64748b",
				hintFontSize: 11,
				hintOpacity: 0.6,
				errorColor: "#dc2626",
				requiredColor: "#ef4444",
			},
			slots: { default: "<input />" },
		});
		expect(html).toContain("--cosy-field-gap: 8px;");
		expect(html).toContain("--cosy-field-label-color: #0f172a;");
		expect(html).toContain("--cosy-field-label-font-size: 12px;");
		expect(html).toContain("--cosy-field-label-font-weight: 500;");
		expect(html).toContain("--cosy-field-hint-color: #64748b;");
		expect(html).toContain("--cosy-field-hint-font-size: 11px;");
		expect(html).toContain("--cosy-field-hint-opacity: 0.6;");
		expect(html).toContain("--cosy-field-error-color: #dc2626;");
		expect(html).toContain("--cosy-field-required-color: #ef4444;");
		expect(html).toContain('for="title-input"');
		expect(html).toContain("提示");

		const withError = await container.renderComponent(FieldWithCss, {
			props: { label: "标题", hint: "提示", error: "必填" },
		});
		expect(withError).toContain("必填");
		expect(withError).not.toContain("提示");
	});

	it("stylesheet exposes form tokens, variants and state selectors", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(InputWithCss, {
			props: { variant: "error" },
		});
		for (const needle of [
			"--cosy-input-bg",
			"--cosy-input-font-variant-numeric",
			"--cosy-input-hover-bg",
			"--cosy-input-focus-shadow",
			"--cosy-input-disabled-opacity",
			"--cosy-input-readonly-opacity",
			"--cosy-input-invalid-border",
			"--cosy-input-dark-focus",
			'[aria-invalid="true"]',
			"prefers-reduced-motion: reduce",
		]) {
			expect(html).toContain(needle);
		}
		const selectHtml = await container.renderComponent(SelectWithCss, {
			props: {},
			slots: { default: "<option>A</option>" },
		});
		for (const needle of [
			"--cosy-select-appearance",
			"--cosy-select-dark-focus",
			".cosy-select--primary",
		]) {
			expect(selectHtml).toContain(needle);
		}
		const textareaHtml = await container.renderComponent(TextareaWithCss, {
			props: {},
		});
		for (const needle of [
			"--cosy-textarea-resize",
			"--cosy-textarea-dark-focus",
			".cosy-textarea--error",
		]) {
			expect(textareaHtml).toContain(needle);
		}
		const fieldHtml = await container.renderComponent(FieldWithCss, {
			props: { label: "字段" },
		});
		for (const needle of [
			"--cosy-field-gap",
			"--cosy-field-label-color",
			"--cosy-field-hint-opacity",
			".cosy-field__required",
		]) {
			expect(fieldHtml).toContain(needle);
		}
	});
});
