import { readFileSync } from "node:fs";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import { renderBadgeHtml } from "../internal/badge";
import BadgeWithCss from "../src/Badge.astro?container";
import ButtonWithCss from "../src/Button.astro?container";
import SkeletonBarWithCss from "../src/SkeletonBar.astro?container";

describe("Badge soft/outline, Button outline tone and SkeletonBar contracts", () => {
	it("Badge renders soft and neutral classes with self-contained tone styles", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(BadgeWithCss, {
			props: { variant: "success", size: "sm", soft: true },
		});
		expect(html).toContain("cosy-badge");
		expect(html).toContain("cosy-badge--success");
		expect(html).toContain("cosy-badge--soft");
		expect(html).toContain("cosy-badge--sm");
		expect(html).not.toContain("kui-badge");
		const css = readFileSync(new URL("../badge.css", import.meta.url), "utf8");
		expect(css).toContain(".cosy-badge--soft");
		expect(css).toContain(".cosy-badge--neutral");

		const neutral = await container.renderComponent(BadgeWithCss, {
			props: { variant: "neutral", outline: true },
		});
		expect(neutral).toContain("cosy-badge--neutral");
		expect(neutral).toContain("cosy-badge--outline");

		const softCombo = await container.renderComponent(BadgeWithCss, {
			props: { variant: "soft", color: "primary", size: "xs" },
		});
		expect(softCombo).toContain("cosy-badge--primary");
		expect(softCombo).toContain("cosy-badge--soft");
		expect(softCombo).toContain("cosy-badge--xs");
		expect(softCombo).not.toContain("cosy-badge--soft--");
	});


	it("Badge supports pill/dot/uppercase/link, 2xs and forwards HTML attributes", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(BadgeWithCss, {
			props: {
				variant: "primary",
				size: "2xs",
				shape: "pill",
				dot: true,
				uppercase: true,
				soft: true,
				"data-test": "badge",
				title: "提示",
			},
		});
		expect(html).toContain("cosy-badge--2xs");
		expect(html).toContain("cosy-badge--pill");
		expect(html).toContain("cosy-badge--uppercase");
		expect(html).toContain("cosy-badge__dot");
		expect(html).toContain('data-test="badge"');
		expect(html).toContain('title="提示"');

		const link = await container.renderComponent(BadgeWithCss, {
			props: { href: "/tags/1/", variant: "neutral", soft: true, shape: "pill" },
			slots: { default: "标签" },
		});
		expect(link).toContain("<a ");
		expect(link).toContain('href="/tags/1/"');
		expect(link).toContain("cosy-badge--link");
	});

	it("renderBadgeHtml escapes text/attrs and supports raw html", () => {
		const text = renderBadgeHtml({
			content: '<script>alert(1)</script>',
			variant: "success",
			soft: true,
			shape: "pill",
			size: "2xs",
			dot: true,
			attrs: { "data-id": 'a"b' },
		});
		expect(text).toContain("&lt;script&gt;");
		expect(text).not.toContain("<script>");
		expect(text).toContain("cosy-badge__dot");
		expect(text).toContain('data-id="a&quot;b"');
		const raw = renderBadgeHtml({ html: "<strong>OK</strong>", href: "/x/" });
		expect(raw).toContain("<a ");
		expect(raw).toContain("<strong>OK</strong>");
	});

	it("Button outline uses tone custom property for color combination", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(ButtonWithCss, {
			props: { variant: "outline", class: "cosy-btn--error" },
		});
		expect(html).toContain("cosy-btn--outline");
		expect(html).toContain("cosy-btn--error");
		expect(html).toContain("--cosy-btn-tone: var(--cosy-btn-error)");
		expect(html).toContain("--_cosy-btn-color: var(--cosy-btn-tone, var(--_cosy-btn-primary-ink))");
		expect(html).toContain(".cosy-btn--active");
	});

	it("SkeletonBar renders preset dimensions and self-contained animation styles", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(SkeletonBarWithCss, {
			props: { width: "third", height: "heading", animated: true },
		});
		expect(html).toContain("cosy-skeleton-bar");
		expect(html).toContain("cosy-skeleton-bar--animated");
		expect(html).toContain("width: 33.333%; height: 2rem;");
		expect(html).toContain(".cosy-skeleton-bar {");
		expect(html).toContain("cosy-skeleton-bar 1.8s ease-in-out infinite");
		expect(html).not.toContain("kui-skeleton");
	});
});
